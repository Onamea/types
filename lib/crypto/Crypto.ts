import type { CryptoIndex, CryptoName } from "./CryptoNames.ts"
import { parseCryptoIndex } from "./CryptoNames.ts"
import type { PrimaryKey } from "../../PrimaryKey.ts"
import { type PrimaryChars, isPrimaryChars } from "../characters.ts"
import { primaryCharsToUint8Array, publicKeyToPrimaryChars } from "../codec.ts"
import { isUint8ArrayOfLength } from "../utils/isUint8Array.ts"
import { type HexString, toHex } from "../Hex.ts"
import last from "../utils/last.ts"

export type PublicKey = Uint8Array
export type PublicKeyDisplay = HexString
export type PrivateKey = Uint8Array
export type PrivateKeyDisplay = HexString
export type Mnemonic = string
export type KeyPair = {
  cryptoName: CryptoName
  publicKey: PublicKey
  privateKey: PrivateKey
  mnemonic?: Mnemonic
}
export type Signature = Uint8Array
export type SignatureDisplay = HexString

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

export const primaryKeyToPublicKey = (length: number, index: CryptoIndex) => (primaryKey: PrimaryKey): PublicKey => {
  if (isPrimaryKey(length, index)(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const primaryChars = primaryKey.slice(0, -1)
  return primaryCharsToUint8Array(primaryChars)
}

export const displayPublicKey = (publicKey: PublicKey): PublicKeyDisplay => {
  return toHex(publicKey)
}

export const displayPrivateKey = (privateKey: PublicKey): PrivateKeyDisplay => {
  return toHex(privateKey)
}

export const isSignature = (length: number) => (value: unknown): value is Signature => {
  return isUint8ArrayOfLength(value, length)
}

export const displaySignature = (signature: Signature): SignatureDisplay => {
  return toHex(signature)
}

export const isPrimaryKey = (length: number, index: CryptoIndex) => (value: unknown): value is PrimaryKey => {
  return isPrimaryChars(value) && value.length === length && parseCryptoIndex(last(value)) === index
}

export const appendCryptoIndexToPrimaryChars = (index: CryptoIndex) => (primaryChars: PrimaryChars): PrimaryKey => {
  return primaryChars + index.toString()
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
