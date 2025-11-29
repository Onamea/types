import { isPrimaryKey, readCryptoNameFromPrimaryKey, type PrimaryKey } from "../../PrimaryKey.ts"
import { isName, type Name } from "../../Name.ts"
import { isNameKey, type NameKey } from "../../NameKey.ts"
import { isFingerprint, isFingerprintDisplay, type Fingerprint, type FingerprintDisplay } from "../../Fingerprint.ts"
import { isPublicKeyDisplay, type PublicKeyDisplay } from "../../Crypto.ts"
import type { Operations } from "./Operation.ts"
import { buildFromOperations, areOperations } from "./Operations.ts"
import isObject from "../utils/isObject.ts"
import isString from "../utils/isString.ts"
import isBoolean from "../utils/isBoolean.ts"
import isArray from "../utils/isArray.ts";

export type IdentityKey = NameKey | PrimaryKey | PublicKeyDisplay
export type IdentityKeys = IdentityKey[]

export type Identity = {
  primaryKey: PrimaryKey
  name: Name
  nameKey: NameKey
  fingerprint: Fingerprint
  fingerprintDisplay: FingerprintDisplay
  publicKey: PublicKeyDisplay
  body: string | undefined
  tombstone: boolean
  subKeys: IdentityKeys
  operations: Operations
}

export const isIdentityKey = (value: unknown): value is IdentityKey => {
  return (
    isNameKey(value) || 
    isPrimaryKey(value) || 
    isPublicKeyDisplay("Ed25519", value) ||
    isPublicKeyDisplay("ECDSA", value) ||
    isPublicKeyDisplay("Schnorr", value)
  )
}

export const areIdentityKeys = (values: unknown): values is IdentityKeys => {
  return isArray(values) && values.every(isIdentityKey)
}

export const isIdentity = (value: unknown): value is Identity => {
  if (isObject(value) === false) return false
  const { publicKey, primaryKey, name, nameKey, fingerprint, body, fingerprintDisplay, tombstone, operations, subKeys } = value
  if (isPrimaryKey(primaryKey) === false) return false
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  return (
    isPublicKeyDisplay(cryptoName, publicKey) &&
    isName(name) &&
    isNameKey(nameKey) &&
    isFingerprint(fingerprint) &&
    isFingerprintDisplay(fingerprintDisplay) &&
    (body === undefined || isString(body)) &&
    isBoolean(tombstone) &&
    areOperations(operations) &&
    areIdentityKeys(subKeys)
  )
}

export const validateIdentity = async (identity: Identity): Promise<boolean> => {
  const { nameKey, operations } = identity
  const buildIdentity = await buildFromOperations(operations, nameKey)
  return (
    identity.primaryKey === buildIdentity.primaryKey &&
    identity.name === buildIdentity.name &&
    identity.fingerprintDisplay === buildIdentity.fingerprintDisplay &&
    identity.body === buildIdentity.body &&
    identity.tombstone === buildIdentity.tombstone
  )
}

