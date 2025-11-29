import { isNameKey, type NameKey } from "../../NameKey.ts"
import type { SignatureDisplay } from "../crypto/Cryptos.ts"
import { type Hash, isHash, messageToHash } from "../Hash.ts"
import { toRawOperation } from "./RawOperation.ts"
import isObject from "../utils/isObject.ts"
import isString from "../utils/isString.ts"
import { isIdentityKey, type IdentityKey } from "./Identity.ts"

export type Id = NameKey
export type Body = string

export const operations = ["CREATE", "SET", "DELETE", "GRANT", "REVOKE"] as const 
export type OperationType = keyof typeof operations
export type OperationName = (typeof operations)[number]

export type AbstractOperation = {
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
export type GrantOperation = AbstractOperation & {
  previousHash: Hash
  type: "GRANT"
  subKey: IdentityKey
}
export type RevokeOperation = AbstractOperation & {
  previousHash: Hash
  type: "REVOKE"
}
export type Operation = CreateOperation | SetOperation | DeleteOperation | GrantOperation | RevokeOperation
export type NonCreateOperation = SetOperation | DeleteOperation
export type Operations = Operation[]
export type SignedOperation = Operation & {
  signature: SignatureDisplay
}
export type OperationWithoutHash = Omit<Operation, "hash">

const isOperationName = (value: unknown): value is OperationName => {
  return isString(value) && operations.includes(value as OperationName)
}

export const isOperation = (value: unknown): value is Operation => {
  return isObject(value) && isHash(value.hash) && isNameKey(value.id)&& isOperationName(value.type)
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

export const isGrantOperation = (operation: Operation): operation is GrantOperation => {
  return operation.type === "GRANT"
}

export const isRevokeOperation = (operation: Operation): operation is RevokeOperation => {
  return operation.type === "REVOKE"
}

export const hashOperation = async (operation: OperationWithoutHash): Promise<Hash> => {
  return await messageToHash(toRawOperation(operation))
}

export const createCreateOperation = async (id: NameKey): Promise<CreateOperation> => {
  const operation = { id, type: "CREATE" } as const
  const hash = await hashOperation(operation)
  return { hash, ...operation } 
}

export const createSetOperation = async (id: NameKey, previousHash: Hash, body: Body): Promise<SetOperation> => {
  const operation = { id, previousHash, type: "SET", body } as const
  const hash = await hashOperation(operation)
  return { hash, ...operation }
}

export const createDeleteOperation = async (id: NameKey, previousHash: Hash): Promise<DeleteOperation> => {
  const operation = { id, previousHash, type: "DELETE" } as const
  const hash = await hashOperation(operation)
  return { hash, ...operation }
}

export const createGrantOperation = async (id: NameKey, previousHash: Hash, subKey: IdentityKey): Promise<GrantOperation> => {
  const operation = { id, previousHash, type: "GRANT", subKey } as const
  const hash = await hashOperation(operation)
  return { hash, ...operation }
}

export const createRevokeOperation = async (id: NameKey, previousHash: Hash): Promise<RevokeOperation> => {
  const operation = { id, previousHash, type: "REVOKE" } as const
  const hash = await hashOperation(operation)
  return { hash, ...operation }
}

export const isOwnable = (operation: Operation): boolean => {
  const { id } = operation
  return isIdentityKey(id)
}
