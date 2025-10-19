export { publicKeyToPrimaryKey } from "./lib/crypto/Cryptos.ts"

import { type PublicKey, isPrimaryKey as isPrimaryKeyByCryptoName, primaryKeyToPublicKey as primaryKeyToPublicKeyByCryptoName } from "./lib/crypto/Cryptos.ts"
import { publicKeyToFingerprint } from "./Fingerprint.ts"
import { type CryptoIndex, type CryptoName, cryptoNames, parseCryptoIndex } from "./lib/crypto/CryptoNames.ts"
import { fingerprintStartsWithFingerprint, isFingerprint, type Fingerprint } from "./Fingerprint.ts"
import { primaryCharsRegex } from "./lib/characters.ts"
import isString from "./lib/utils/isString.ts"
import last from "./lib/utils/last.ts"

export type PrimaryChars = string 
export type PrimaryKey = string

export const isPrimaryChars = (value: unknown): value is PrimaryChars => {
  return isString(value) && primaryCharsRegex.test(value)
}

export const isPrimaryKey = (value: unknown): value is PrimaryKey => {
  if (isString(value) === false) return false
  try {
    const cryptoName = readCryptoNameFromPrimaryKey(value)
    return isPrimaryKeyByCryptoName(cryptoName, value)
  } catch {
    return false
  }
}

// TODO: Implement validation of PrimaryKey based on CryptoName
export const primaryKeyToPublicKey = (primaryKey: PrimaryKey): PublicKey => {
  const name = readCryptoNameFromPrimaryKey(primaryKey)
  return primaryKeyToPublicKeyByCryptoName(name, primaryKey)
}

export const primaryKeyToFingerprint = async (primaryKey: PrimaryKey): Promise<Fingerprint> => {
  const publicKey = primaryKeyToPublicKey(primaryKey)
  return await publicKeyToFingerprint(publicKey)
}

export const fingerprintBelongsToPrimaryKey = async (primaryKey: PrimaryKey, fingerprint: Fingerprint): Promise<boolean> => {
  if (!isFingerprint(fingerprint)) {
    throw new Error("Invalid Fingerprint")
  }
  const primaryKeyFingerprint = await primaryKeyToFingerprint(primaryKey)
  return fingerprintStartsWithFingerprint(primaryKeyFingerprint, fingerprint)
}

export const readCryptoIndexFromPrimaryKey = (primaryKey: PrimaryKey): CryptoIndex => {
  return parseCryptoIndex(last(primaryKey))
}

export const readCryptoNameFromPrimaryKey = (primaryKey: PrimaryKey): CryptoName => {
  const index = readCryptoIndexFromPrimaryKey(primaryKey)
  const name = cryptoNames[index]
  if (isPrimaryKeyByCryptoName(name, primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  return name
}
