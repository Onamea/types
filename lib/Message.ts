import { type PrimaryKey, isPrimaryKey } from "../PrimaryKey.ts"
import { type Name, isName, nameBelongsToPrimaryKey } from "../Name.ts"
import { type Hash, isHash, createHash } from "./Hash.ts"
import type { Signature } from "./authentication.ts"

type RawMessage = string
type MessageType = "CREATE" | "SET" | "TOMBSTONE"
type Body = string

type AbstractMessage = {
  primaryKey: PrimaryKey
  name: Name
  type: MessageType
}
export type CreateMessage = AbstractMessage & {
  primaryKey: PrimaryKey
  name: Name
  type: "CREATE"
}
export type SetMessage = AbstractMessage & {
  primaryKey: PrimaryKey
  name: Name
  previousHash: Hash
  type: "SET"
  body: Body
}
export type TombstoneMessage = AbstractMessage & {
  primaryKey: PrimaryKey
  name: Name
  previousHash: Hash
  type: "TOMBSTONE"
}
export type Message = CreateMessage | SetMessage | TombstoneMessage
export type SignedMessage = Message & {
  hash: Hash
  signature: Signature
}

const delimiter = "\n"

const joinWithDelimiter = (parts: string[]): string => {
  return parts.join(delimiter)
}

export const toRawMessage = (message: Message): RawMessage => {
  const { primaryKey, name, type } = message
  if (type === "CREATE") {
    return joinWithDelimiter([primaryKey, name])
  }
  const { previousHash } = message as SetMessage | TombstoneMessage
  if (type === "SET") {
    const { body } = message as SetMessage
    return joinWithDelimiter([primaryKey, name, previousHash, type, body])
  }
  if (type === "TOMBSTONE") {
    return joinWithDelimiter([primaryKey, name, previousHash, type])
  }
  throw new Error("Invalid Message type")
}

export const createCreateMessage = (primaryKey: string, name: string): CreateMessage => {
  return { primaryKey, name, type: "CREATE" }
}

export const createSetMessage = (primaryKey: string, name: string, previousHash: Hash, body: Body): SetMessage => {
  return { primaryKey, name, previousHash, type: "SET", body }
}

export const createTombstoneMessage = (primaryKey: string, name: string, previousHash: Hash): TombstoneMessage => {
  return { primaryKey, name, previousHash, type: "TOMBSTONE" }
}

export const parseMessage = (message: RawMessage): Message => {
  const [primaryKey, name, previousHash, messageType, ...rest] = message.split(delimiter)
  if (!isPrimaryKey(primaryKey)) {
    throw new Error("Invalid Message: Invalid primary key")
  }
  if (!isName(name)) {
    throw new Error("Invalid Message: Invalid name")
  }
  if (!nameBelongsToPrimaryKey(name, primaryKey)) {
    throw new Error("Invalid Message: Name does not belong to primary key")
  }
  if (previousHash === undefined) {
    return createCreateMessage(primaryKey, name)
  }
  if (!isHash(previousHash)) {
    throw new Error("Invalid Message: Invalid hash")
  }
  if (messageType === "SET") {
    return createSetMessage(primaryKey, name, previousHash, rest.join(delimiter))
  }
  if (messageType === "TOMBSTONE") {
    if (rest.length > 0) {
      throw new Error("Invalid tombstone message: unexpected body")
    }
    return createTombstoneMessage(primaryKey, name, previousHash)
  }
  throw new Error("Invalid message")
}

export const hashMessage = async (message: RawMessage): Promise<Hash> => {
  return await createHash(message)
}