import { primaryKeyToPublicKey } from "../PublicKey.ts"
import { type PrimaryKey, isPrimaryKey, } from "../PrimaryKey.ts"
import { type Name, isName, nameBelongsToPrimaryKey } from "../Name.ts" 
import { type Hash, isHash, messageToHash } from "./Hash.ts"
import { type Signature, verify } from "./authentication.ts"
import isObject from "./utils/isObject.ts";
import isString from "./utils/isString.ts";

type RawOperation = string
type Body = string

const operations = ["CREATE", "SET", "DELETE"] as const 
type OperationType = keyof typeof operations
type OperationName = (typeof operations)[number]

type AbstractOperation = {
  hash: Hash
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
  signature: Signature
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

export const toRawOperation = (operation: OperationWithoutHash): RawOperation => {
  const { primaryKey, name, type } = operation
  if (type === "CREATE") {
    return joinWithDelimiter([primaryKey, name])
  }
  const { previousHash } = operation as SetOperation | DeleteOperation
  if (type === "SET") {
    const { body } = operation as SetOperation
    return joinWithDelimiter([primaryKey, name, previousHash, "1", body])
  }
  if (type === "DELETE") {
    return joinWithDelimiter([primaryKey, name, previousHash, "2"])
  }
  throw new Error("Invalid Operation type")
}

export const createCreateOperation = async (primaryKey: PrimaryKey, name: Name): Promise<CreateOperation> => {
  const operation = { primaryKey, name, type: "CREATE" } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation } 
}

export const createSetOperation = async (primaryKey: PrimaryKey, name: Name, previousHash: Hash, body: Body): Promise<SetOperation> => {
  const operation = { primaryKey, name, previousHash, type: "SET", body } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation }
}

export const createDeleteOperation = async (primaryKey: PrimaryKey, name: Name, previousHash: Hash): Promise<DeleteOperation> => {
  const operation = { primaryKey, name, previousHash, type: "DELETE" } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation }
}

export const parseOperation = async (message: RawOperation): Promise<Operation> => {
  const [primaryKey, name, previousHash, operationTypeString, ...rest] = message.split(delimiter)
  const operationType: OperationType | undefined = operationTypeString !== undefined ? parseInt(operationTypeString, 10) : undefined
  const body = rest.length > 0 ? rest.join(delimiter) : undefined
  if (!isPrimaryKey(primaryKey)) {
    throw new Error("Invalid Operation: Invalid primary key")
  }
  if (!isName(name)) {
    throw new Error("Invalid Operation: Invalid name")
  }
  if (!nameBelongsToPrimaryKey(name, primaryKey)) {
    throw new Error("Invalid Operation: Name does not belong to primary key")
  }
  if (previousHash === undefined) {
    return await createCreateOperation(primaryKey, name)
  }
  if (!isHash(previousHash)) {
    throw new Error("Invalid Operation: Invalid hash")
  }
  if (operationType === 1) {
    return await createSetOperation(primaryKey, name, previousHash, body ?? "")
  }
  if (operationType === 2) {
    if (body !== undefined) {
      throw new Error("Invalid DELETE message: unexpected body")
    }
    return await createDeleteOperation(primaryKey, name, previousHash)
  }
  throw new Error("Invalid message")
}

export const hashOperation = async (rawOperation: RawOperation): Promise<Hash> => {
  return await messageToHash(rawOperation)
}

export const verifyOperation = async (signedOperation: SignedOperation): Promise<boolean> => {
  const { hash, signature, primaryKey } = signedOperation
  const publicKey = primaryKeyToPublicKey(primaryKey)
  const messageHash = await hashOperation(toRawOperation(signedOperation))
  if (messageHash !== hash) return false
  return verify(hash, signature, publicKey)
}