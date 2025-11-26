
import { isPrimaryKey, readCryptoNameFromPrimaryKey, type PrimaryKey } from "../../PrimaryKey.ts"
import { isName, type Name } from "../../Name.ts"
import { isNameKey, type NameKey } from "../../NameKey.ts"
import { isFingerprint, isFingerprintDisplay, type Fingerprint, type FingerprintDisplay } from "../../Fingerprint.ts"
import { isPublicKey, type PublicKey } from "../../Crypto.ts"
import type { Operations } from "./Operation.ts"
import { buildFromOperations, isOperations } from "./Operations.ts"
import isObject from "../utils/isObject.ts"
import isString from "../utils/isString.ts"
import isBoolean from "../utils/isBoolean.ts"

export type Identity = {
  primaryKey: PrimaryKey
  name: Name
  nameKey: NameKey
  fingerprint: Fingerprint
  fingerprintDisplay: FingerprintDisplay
  publicKey: PublicKey
  // publicKey: PublicKeyDisplay
  body: string | undefined
  tombstone: boolean
  operations: Operations
}

export const isIdentity = (value: unknown): value is Identity => {
  if (isObject(value) === false) return false
  const { publicKey, primaryKey, name, nameKey, fingerprint, body, fingerprintDisplay, tombstone, operations } = value
  if (isPrimaryKey(primaryKey) === false) return false
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  return (
    isPublicKey(cryptoName, publicKey) &&
    isName(name) &&
    isNameKey(nameKey) &&
    isFingerprint(fingerprint) &&
    isFingerprintDisplay(fingerprintDisplay) &&
    (body === undefined || isString(body)) &&
    isBoolean(tombstone) &&
    isOperations(operations)
  )
}

export const validateIdentity = async (identity: Identity): Promise<boolean> => {
  const { primaryKey, name, operations } = identity
  const buildIdentity = await buildFromOperations(operations, primaryKey, name)
  return (
    identity.primaryKey === buildIdentity.primaryKey &&
    identity.name === buildIdentity.name &&
    identity.fingerprintDisplay === buildIdentity.fingerprintDisplay &&
    identity.body === buildIdentity.body &&
    identity.tombstone === buildIdentity.tombstone
  )
}

