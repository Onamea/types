import { isPrimaryKey } from "../../PrimaryKey.ts"
import { isName } from "../../Name.ts" 
import { type NameKey, isNameKey } from "../../NameKey.ts"
import type { SignatureDisplay } from "../crypto/Cryptos.ts"
import { type Hash, isHash, messageToHash } from "../Hash.ts"
import isObject from "../utils/isObject.ts"
import isString from "../utils/isString.ts"

type RawOperation = string
type Id = NameKey
type Body = string

const operations = ["CREATE", "SET", "DELETE"] as const 
type OperationType = keyof typeof operations
type OperationName = (typeof operations)[number]

type AbstractOperation = {
  hash: Hash
  id: Id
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
  const { id, type } = operation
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

export const hashOperation = async (rawOperation: RawOperation): Promise<Hash> => {
  return await messageToHash(rawOperation)
}

export const createCreateOperation = async (id: NameKey): Promise<CreateOperation> => {
  const operation = { id, type: "CREATE" } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation } 
}

export const createSetOperation = async (id: NameKey, previousHash: Hash, body: Body): Promise<SetOperation> => {
  const operation = { id, previousHash, type: "SET", body } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation }
}

export const createDeleteOperation = async (id: NameKey, previousHash: Hash): Promise<DeleteOperation> => {
  const operation = { id, previousHash, type: "DELETE" } as const
  const hash = await hashOperation(toRawOperation(operation))
  return { hash, ...operation }
}


export const parseOperation = async (operation: RawOperation): Promise<Operation> => {
  const [id, previousHash, operationTypeString, ...rest] = operation.split(delimiter)
  if (isNameKey(id) === false) {
    throw new Error("Invalid Operation: Invalid NameKey")
  }
  const operationType: OperationType | undefined = operationTypeString !== undefined ? parseInt(operationTypeString, 10) : undefined
  const body = rest.length > 0 ? rest.join(delimiter) : undefined
  if (previousHash === undefined) {
    return await createCreateOperation(id)
  }
  if (!isHash(previousHash)) {
    throw new Error("Invalid Operation: Invalid Hash")
  }
  if (operationType === 1) {
    return await createSetOperation(id, previousHash, body ?? "")
  }
  if (operationType === 2) {
    if (body !== undefined) {
      throw new Error("Invalid DELETE Operation: Unexpected body")
    }
    return await createDeleteOperation(id, previousHash)
  }
  throw new Error("Invalid Operation")
}
