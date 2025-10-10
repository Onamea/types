import { type PrimaryKey, isPrimaryKey } from "../PrimaryKey.ts"
import { type Name, isName, nameBelongsToPrimaryKey } from "../Name.ts"
import { type Hash, isHash, createHash } from "./Hash.ts"

type RawMessage = string
type CreateMessage = {
  primaryKey: PrimaryKey
  name: Name
}
type SetMessage = {
  hash: Hash
  type: "SET"
  content: Content
}
type TombstoneMessage = {
  hash: Hash
  type: "TOMBSTONE"
}
export type Message = CreateMessage | SetMessage | TombstoneMessage

type Content = string

const delimiter = "\n"

const joinWithDelimiter = (parts: string[]): string => {
  return parts.join(delimiter)
}

export const createCreateMessage = (primaryKey: string, name: string): RawMessage => {
  return joinWithDelimiter([primaryKey, name])
}

const parseCreateMessage = (message: RawMessage): CreateMessage => {
  const [primaryKey, name] = message.split(delimiter)
  if (!isPrimaryKey(primaryKey)) {
    throw new Error("Invalid create message: invalid primary key")
  } 
  if (!isName(name)) {
    throw new Error("Invalid create message: invalid name")
  } 
  if (!nameBelongsToPrimaryKey(name, primaryKey)) {
    throw new Error("Invalid create message: name does not belong to primary key")
  }
  return { primaryKey, name }
}

export const createSetMessage = (hash: Hash, content: Content): RawMessage => {
  return joinWithDelimiter([hash, "SET", content])
}

const parseSetMessage = (message: RawMessage): SetMessage => {
  const [hash, type, ...rest] = message.split(delimiter)
  if (!isHash(hash)) {
    throw new Error("Invalid set message: invalid hash")
  }
  if (type !== "SET") {
    throw new Error("Invalid set message: invalid type")
  }
  const content = rest.join(delimiter)
  return { hash, type, content }
}

export const createTombstoneMessage = (hash: Hash): RawMessage => {
  return joinWithDelimiter([hash, "TOMBSTONE"])
}

const parseTombstoneMessage = (message: RawMessage): TombstoneMessage => {
  const [hash, type] = message.split(delimiter)
  if (!isHash(hash)) {
    throw new Error("Invalid tombstone message: invalid hash")
  }
  if (type !== "TOMBSTONE") {
    throw new Error("Invalid tombstone message: invalid type")
  }
  return { hash, type }
}

export const parseMessage = (message: RawMessage) : Message => {
  const [first, second] = message.split(delimiter)
  if (isHash(first)) {
    if (second === "SET") {
      return parseSetMessage(message)
    }
    if (second === "TOMBSTONE") {
      return parseTombstoneMessage(message)
    }
  } else {
    return parseCreateMessage(message)
  }
  throw new Error("Invalid message")
}

export const hashMessage = async (message: RawMessage): Promise<Hash> => {
  return await createHash(message)
}