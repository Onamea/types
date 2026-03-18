import isNumber from "../utils/isNumber.ts"
import isString from "../utils/isString.ts"
import type { Flavor } from "../utils/Flavor.ts"

export const cryptoNames = ["Ed25519", "ECDSA", "Schnorr"] as const
export type CryptoName = typeof cryptoNames[number]
export type CryptoIndex = Flavor<number, "CryptoIndex">

export const isCryptoName = (value: unknown): value is CryptoName => {
  return isString(value) && cryptoNames.includes(value as CryptoName)
}

export const indexOfCrypto = (name: CryptoName): CryptoIndex => {
  return cryptoNames.indexOf(name) as CryptoIndex
}

export const isCryptoIndex = (value: unknown): value is CryptoIndex => {
  return isNumber(value) && Number.isInteger(value) && value >= 0 && value < cryptoNames.length
}

export const parseCryptoIndex = (s: string): CryptoIndex => {
  const index = parseInt(s, 10)
  if (isCryptoIndex(index) === false) {
    throw new Error("Invalid Crypto index")
  }
  return index as CryptoIndex
}
