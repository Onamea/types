import type { PublicKey } from "./lib/crypto/KeyPair.ts"
import { isPrimaryKeyByCryptoName, primaryKeyToPublicKeyForCrypto } from "./lib/crypto/Cryptos.ts"
import { type CryptoIndex, type CryptoName, cryptoNames, isCryptoIndex, parseCryptoIndex } from "./lib/crypto/CryptoNames.ts"
import { type Fingerprint, fingerprintStartsWith, fromFingerprintDisplay, isFingerprint, publicKeyToFingerprint } from "./Fingerprint.ts"
import isString from "./lib/utils/isString.ts"
import last from "./lib/utils/last.ts"
import type { PrimaryChars } from "./lib/characters.ts"
import type { Flavor } from "./lib/utils/Flavor.ts"

export type PrimaryKey = Flavor<string, "PrimaryKey">
export type { PrimaryChars } from "./lib/characters.ts"
export { publicKeyToPrimaryKey } from "./lib/crypto/Cryptos.ts"

export const isPrimaryKey = (value: unknown): value is PrimaryKey => {
  if (isString(value) === false) return false
  try {
    const cryptoName = readCryptoNameFromPrimaryKey(value)
    return isPrimaryKeyByCryptoName(cryptoName, value)
  } catch {
    return false
  }
}

export const readCryptoIndexFromPrimaryKey = (primaryKey: PrimaryKey): CryptoIndex => {
  return parseCryptoIndex(last(primaryKey))
}

export const readCryptoNameFromPrimaryKey = (primaryKey: PrimaryKey): CryptoName => {
  const index = readCryptoIndexFromPrimaryKey(primaryKey)
  const name = cryptoNames[index]!
  if (isPrimaryKeyByCryptoName(name, primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  return name
}

export const removeCryptoIndexFromPrimaryKey = (primaryKey: PrimaryKey): PrimaryChars => {
  const index = readCryptoIndexFromPrimaryKey(primaryKey)
  if (isCryptoIndex(index) === false) {
    throw new Error("Invalid CryptoIndex in PrimaryKey")
  }
  return primaryKey.slice(0, -1)
}

export const primaryKeyToPublicKey = (primaryKey: PrimaryKey): PublicKey => {
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  return primaryKeyToPublicKeyForCrypto(cryptoName, primaryKey)
}

export const primaryKeyToFingerprint = async (primaryKey: PrimaryKey): Promise<Fingerprint> => {
  const publicKey = primaryKeyToPublicKey(primaryKey)
  return await publicKeyToFingerprint(publicKey)
}

export const fingerprintDisplayBelongsToPrimaryKey = async (primaryKey: PrimaryKey, fingerprintDisplay: string): Promise<boolean> => {
  const fingerprint = fromFingerprintDisplay(fingerprintDisplay)
  return await fingerprintBelongsToPrimaryKey(primaryKey, fingerprint)
}

export const fingerprintBelongsToPrimaryKey = async (primaryKey: PrimaryKey, fingerprint: Fingerprint): Promise<boolean> => {
  if (!isFingerprint(fingerprint)) {
    throw new Error("Invalid Fingerprint")
  }
  const primaryKeyFingerprint = await primaryKeyToFingerprint(primaryKey)
  return fingerprintStartsWith(primaryKeyFingerprint, fingerprint)
}
