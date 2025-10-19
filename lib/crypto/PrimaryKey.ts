import { type CryptoIndex, parseCryptoIndex } from "./CryptoNames.ts"
import type { PublicKey } from "./Cryptos.ts"
import { type PrimaryKey, type PrimaryChars, isPrimaryChars, readCryptoIndexFromPrimaryKey } from "../../PrimaryKey.ts"
import { primaryCharsToUint8Array } from "../codec.ts"
import last from "../utils/last.ts"

export const isPrimaryKey = (length: number, index: CryptoIndex) => (value: unknown): value is PrimaryKey => {
  return isPrimaryChars(value) && value.length === length && parseCryptoIndex(last(value)) === index
}

export const appendCryptoIndexToPrimaryChars = (index: CryptoIndex) => (primaryChars: PrimaryChars): PrimaryKey => {
  return primaryChars + index.toString()
}

export const removeCryptoIndexFromPrimaryKey = (length: number, index: CryptoIndex) => (primaryKey: PrimaryKey): PrimaryChars => {
  if (isPrimaryKey(length, index)(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const cryptoIndex = readCryptoIndexFromPrimaryKey(primaryKey)
  if (cryptoIndex !== index) {
    throw new Error("Invalid Crypto index in PrimaryKey")
  }
  return primaryKey.slice(0, -1)
}

export const splitPrimaryKeyAndCryptoIndex = (length: number, index: CryptoIndex) => (primaryKey: PrimaryKey): [PrimaryChars, CryptoIndex] => {
  if (isPrimaryKey(length, index)(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const indexString = last(primaryKey)
  if (indexString !== index.toString()) {
    throw new Error("Invalid Crypto index in PrimaryKey")
  }
  const primaryChars = primaryKey.slice(0, -1)
  return [primaryChars, index]
}

export const primaryKeyToPublicKey = (length: number, index: CryptoIndex) => (primaryKey: PrimaryKey): PublicKey => {
  if (isPrimaryKey(length, index)(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const primaryChars = removeCryptoIndexFromPrimaryKey(length, index)(primaryKey)
  return primaryCharsToUint8Array(primaryChars)
}
