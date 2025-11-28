import { isNameKey } from "../../NameKey.ts"
import { isHash } from "../Hash.ts"
import isString from "../utils/isString.ts"
import type { OperationWithoutHash, Operation, OperationType, SetOperation } from "./Operation.ts"
import { createCreateOperation, createDeleteOperation, createSetOperation } from "./Operation.ts"

export type RawOperation = string

const delimiter = "\n"

const joinWithDelimiter = (parts: string[]): string => {
  return parts.join(delimiter)
}

export const parseRawOperation = async (rawOperation: RawOperation): Promise<Operation> => {
  const [id, previousHash, operationTypeString, ...rest] = rawOperation.split(delimiter)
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

export const isRawOperation = (value: unknown): value is RawOperation => {
  if (isString(value) === false) return false
  try {
    parseRawOperation(value)
    return true
  } catch {
    return false
  }
}

export const toRawOperation = (operation: OperationWithoutHash): RawOperation => {
  const { id, type } = operation
  if (type === "CREATE") {
    return id
  }
  const { previousHash } = operation as SetOperation | SetOperation
  if (type === "SET") {
    const { body } = operation as SetOperation
    return joinWithDelimiter([id, previousHash, "1", body])
  }
  if (type === "DELETE") {
    return joinWithDelimiter([id, previousHash, "2"])
  }
  throw new Error("Invalid Operation type")
}
