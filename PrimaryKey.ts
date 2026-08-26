import type { CryptoIndex, CryptoName, PublicKey, PublicKeyDisplay } from "./Crypto.ts"
import { cryptoNames, displayPublicKey, isCryptoIndex, parseCryptoIndex, isPrimaryKeyByCryptoName, primaryKeyToPublicKeyForCrypto } from "./Crypto.ts"
import type { PrimaryChars } from "./lib/characters.ts"
import isString from "./lib/utils/isString.ts"
import last from "./lib/utils/last.ts"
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

export const primaryKeyToPublicKey = (primaryKey: PrimaryKey): [CryptoName, PublicKey, PublicKeyDisplay] => {
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
  const publicKey = primaryKeyToPublicKeyForCrypto(cryptoName, primaryKey)
  return [cryptoName, publicKey, displayPublicKey(publicKey)]
}
