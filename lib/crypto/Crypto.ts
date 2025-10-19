import type { CryptoIndex, CryptoName } from "./CryptoNames.ts"
import { appendCryptoIndexToPrimaryChars } from "./PrimaryKey.ts"
import type { PrimaryKey } from "../../PrimaryKey.ts"
import { publicKeyToPrimaryChars } from "../codec.ts"
import { isUint8ArrayOfLength } from "../utils/isUint8Array.ts"
import { type HexString, toHex } from "../Hex.ts"

export type PublicKey = Uint8Array
export type PrivateKey = Uint8Array
export type KeyPair = {
  name: CryptoName
  publicKey: PublicKey
  privateKey: PrivateKey
}

export const isPublicKey = (length: number) => (value: unknown): value is PublicKey => {
  return isUint8ArrayOfLength(value, length)
}

export const isPrivateKey = (length: number) => (value: unknown): value is PrivateKey => {
  return isUint8ArrayOfLength(value, length)
}

export const publicKeyToPrimaryKey = (length: number, index: CryptoIndex) => (publicKey: PublicKey): PrimaryKey => {
  if (isPublicKey(length)(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  return appendCryptoIndexToPrimaryChars(index)(publicKeyToPrimaryChars(publicKey))
}

export const displayPublicKey = (publicKey: PublicKey): HexString => {
  return toHex(publicKey)
}

export const displayPrivateKey = (privateKey: PublicKey): HexString => {
  return toHex(privateKey)
}