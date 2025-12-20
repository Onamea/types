import { isPrimaryKey, readCryptoNameFromPrimaryKey, type PrimaryKey } from "../../PrimaryKey.ts"
import { isName, type Name } from "../../Name.ts"
import { isNameKey, type NameKey } from "../../NameKey.ts"
import { isFingerprint, isFingerprintDisplay, type Fingerprint, type FingerprintDisplay } from "../../Fingerprint.ts"
import { type PublicKey, type PublicKeyDisplay, isPublicKeyByCryptoName, isPublicKeyDisplayByCryptoName } from "../../Crypto.ts"
import type { Operations } from "./Operation.ts"
import { areOperations, buildItemFromOperations, buildIdentityFromOperations } from "./Operations.ts"
import isObject from "../utils/isObject.ts"
import isArray from "../utils/isArray.ts"
import isString from "../utils/isString.ts"
import isBoolean from "../utils/isBoolean.ts"

export type IdentityKey = NameKey | PrimaryKey | PublicKeyDisplay
export type IdentityKeys = IdentityKey[]

export const isIdentityKey = (value: unknown): value is IdentityKey => {
  return (
    isNameKey(value) || 
    isPrimaryKey(value) || 
    isPublicKeyDisplayByCryptoName("Ed25519", value) ||
    isPublicKeyDisplayByCryptoName("ECDSA", value) ||
    isPublicKeyDisplayByCryptoName("Schnorr", value)
  )
}

export const areIdentityKeys = (values: unknown): values is IdentityKeys => {
  return isArray(values) && values.every(isIdentityKey)
}

export type Id = string
export type Body = string | undefined
export type Item = {
  id: Id
  body: Body
  tombstone: boolean
  operations: Operations
  relations?: Id[]
}

export type Identity = Item & {
  id: NameKey
  primaryKey: PrimaryKey
  name: Name
  fingerprint: Fingerprint
  fingerprintDisplay: FingerprintDisplay
  publicKey: PublicKey
  publicKeyDisplay: PublicKeyDisplay
  subKeys: IdentityKeys
  referents?: IdentityKeys
}

export const isId = (value: unknown): value is Id => {
  return isString(value) && value.trim().length > 0
}

export const areIds = (values: unknown): values is Id[] => {
  return isArray(values) && values.every(isId)
}

export const isBody = (value: unknown): value is Body => {
  return value === undefined || isString(value)
}

export const isItem = (value: unknown): value is Item => {
  if (isObject(value) === false) return false
  const { id, body, tombstone, relations, operations } = value
  return (
    isId(id) &&
    isBody(body) &&
    isBoolean(tombstone) &&
    areOperations(operations) &&
    relations === undefined || areIds(relations)
  )
}

export const validateItem = (item: Item): boolean => {
  const buildItem = buildItemFromOperations(item.operations, item.id)
  return (
    item.id === buildItem.id &&
    item.body === buildItem.body &&
    item.tombstone === buildItem.tombstone
  )
}

export const isIdentity = (value: unknown): value is Identity => {
  if (isObject(value) === false) return false
  if (isItem(value) === false) return false
  const { id, primaryKey, name, fingerprint, fingerprintDisplay, publicKey, publicKeyDisplay, subKeys, referents } = value as Identity
  if (isPrimaryKey(primaryKey) === false) return false
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  return (
    isNameKey(id) &&
    isName(name) &&
    isFingerprint(fingerprint) &&
    isFingerprintDisplay(fingerprintDisplay) &&
    isPublicKeyByCryptoName(cryptoName, publicKey) &&
    isPublicKeyDisplayByCryptoName(cryptoName, publicKeyDisplay) &&
    areIdentityKeys(subKeys) &&
    (referents === undefined || areIdentityKeys(referents))
  )
}

export const validateIdentity = async (identity: Identity): Promise<boolean> => {
  const { id, operations } = identity
  const buildIdentity = await buildIdentityFromOperations(operations, id)
  return (
    identity.primaryKey === buildIdentity.primaryKey &&
    identity.name === buildIdentity.name &&
    identity.fingerprintDisplay === buildIdentity.fingerprintDisplay &&
    identity.body === buildIdentity.body &&
    identity.tombstone === buildIdentity.tombstone &&
    identity.subKeys.every((subKey, index) => buildIdentity.subKeys[index] === subKey)
  )
}
