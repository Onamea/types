import { type PrimaryKey, isPrimaryKey, primaryKeyToPublicKey, readCryptoNameFromPrimaryKey } from "../../PrimaryKey.ts"
import { type Name, isName, nameBelongsToPrimaryKey } from "../../Name.ts" 
import { type NameKey, parseNameKey, toNameKey } from "../../NameKey.ts"
import { type Hash, isHash, messageToHash } from "../Hash.ts"
import { type SignatureDisplay, displaySignature, sign, verify } from "../crypto/Cryptos.ts"
import isObject from "../utils/isObject.ts"
import isString from "../utils/isString.ts"
import { decodeNewLines } from "../utils/newLineCodec.ts"
import { fromHex } from "../Hex.ts";

type RawOperation = string
type Id = NameKey
type Body = string

const operations = ["CREATE", "SET", "DELETE"] as const 
type OperationType = keyof typeof operations
type OperationName = (typeof operations)[number]

type AbstractOperation = {
  hash: Hash
  id: Id
  primaryKey: PrimaryKey
  name: Name
  type: OperationName
}
export type CreateOperation = AbstractOperation & {
  type: "CREATE"
}
export type SetOperation = AbstractOperation & {
  previousHash: Hash
  type: "SET"
  body: Body
}
export type DeleteOperation = AbstractOperation & {
  previousHash: Hash
  type: "DELETE"
}
export type Operation = CreateOperation | SetOperation | DeleteOperation
export type NonCreateOperation = SetOperation | DeleteOperation
export type Operations = Operation[]
export type SignedOperation = Operation & {
  signature: SignatureDisplay
}
type OperationWithoutHash = Omit<Operation, "hash">

const delimiter = "\n"

const joinWithDelimiter = (parts: string[]): string => {
  return parts.join(delimiter)
}

const isOperationName = (value: unknown): value is OperationName => {
  return isString(value) && operations.includes(value as OperationName)
}

export const isOperation = (value: unknown): value is Operation => {
  return isObject(value) && isHash(value.hash) && isPrimaryKey(value.primaryKey) && isName(value.name) && isOperationName(value.type)
}

export const isCreateOperation = (operation: Operation): operation is CreateOperation => {
  return operation.type === "CREATE"
}

export const isSetOperation = (operation: Operation): operation is SetOperation => {
  return operation.type === "SET"
}

export const isDeleteOperation = (operation: Operation): operation is DeleteOperation => {
  return operation.type === "DELETE"
}

export const toRawOperation = (operation: OperationWithoutHash): RawOperation => {
  const { primaryKey, name, type } = operation
  const id = createId(primaryKey, name)
  if (type === "CREATE") {
    return id
  }
  const { previousHash } = operation as SetOperation | DeleteOperation
  if (type === "SET") {
    const { body } = operation as SetOperation
    return joinWithDelimiter([id, previousHash, "1", body])
  }
  if (type === "DELETE") {
    return joinWithDelimiter([id, previousHash, "2"])
  }
  throw new Error("Invalid Operation type")
}

export const createCreateOperation = async (primaryKey: PrimaryKey, name: Name): Promise<CreateOperation> => {
  const id = createId(primaryKey, name)
  const operation = { id, primaryKey, name, type: "CREATE" } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation } 
}

export const createSetOperation = async (primaryKey: PrimaryKey, name: Name, previousHash: Hash, body: Body): Promise<SetOperation> => {
  const id = createId(primaryKey, name)
  const operation = { id, primaryKey, name, previousHash, type: "SET", body } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation }
}

export const createDeleteOperation = async (primaryKey: PrimaryKey, name: Name, previousHash: Hash): Promise<DeleteOperation> => {
  const id = createId(primaryKey, name)
  const operation = { id, primaryKey, name, previousHash, type: "DELETE" } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation }
}

const parseId = (s: string) : [Id, PrimaryKey, Name] => {
  const id = decodeNewLines(s)
  const [primaryKey, name, nameKey] = parseNameKey(id)
  if (!isPrimaryKey(primaryKey)) {
    throw new Error("Invalid Id: Invalid PrimaryKey")
  }
  if (!isName(name)) {
    throw new Error("Invalid Id: Invalid Name")
  }
  return [nameKey, primaryKey, name]
}

const createId = (primaryKey: PrimaryKey, name: Name): Id => {
  return toNameKey(name, primaryKey)
}

export const parseOperation = async (operation: RawOperation): Promise<Operation> => {
  const [idString, previousHash, operationTypeString, ...rest] = operation.split(delimiter)
  const [, primaryKey, name] = parseId(idString)
  const operationType: OperationType | undefined = operationTypeString !== undefined ? parseInt(operationTypeString, 10) : undefined
  const body = rest.length > 0 ? rest.join(delimiter) : undefined
  if (!isPrimaryKey(primaryKey)) {
    throw new Error("Invalid Operation: Invalid PrimaryKey")
  }
  if (!isName(name)) {
    throw new Error("Invalid Operation: Invalid Name")
  }
  if (!nameBelongsToPrimaryKey(name, primaryKey)) {
    throw new Error("Invalid Operation: Name does not belong to PrimaryKey")
  }
  if (previousHash === undefined) {
    return await createCreateOperation(primaryKey, name)
  }
  if (!isHash(previousHash)) {
    throw new Error("Invalid Operation: Invalid Hash")
  }
  if (operationType === 1) {
    return await createSetOperation(primaryKey, name, previousHash, body ?? "")
  }
  if (operationType === 2) {
    if (body !== undefined) {
      throw new Error("Invalid DELETE Operation: Unexpected body")
    }
    return await createDeleteOperation(primaryKey, name, previousHash)
  }
  throw new Error("Invalid Operation")
}

export const hashOperation = async (rawOperation: RawOperation): Promise<Hash> => {
  return await messageToHash(rawOperation)
}

export const signOperation = async (operation: Operation, privateKey: Uint8Array): Promise<SignedOperation> => {
  const { hash, primaryKey } = operation
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  const signature = await sign(cryptoName, hash, privateKey)
  const signatureDisplay = displaySignature(cryptoName, signature)
  return { ...operation, signature: signatureDisplay }
}

export const verifyOperation = async (signedOperation: SignedOperation): Promise<boolean> => {
  const { hash, signature: signatureDisplay, primaryKey } = signedOperation
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  const publicKey = primaryKeyToPublicKey(primaryKey)
  const messageHash = await hashOperation(toRawOperation(signedOperation))
  if (messageHash !== hash) return false
  const signature = fromHex(signatureDisplay)
  return verify(cryptoName, hash, signature, publicKey)
}