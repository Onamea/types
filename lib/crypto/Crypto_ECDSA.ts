import { getPublicKey, signAsync, verify as secpVerify, keygen, hashes, Point } from "@noble/secp256k1"
import { sha256 } from "@noble/hashes/sha2.js"
import type { PublicKey } from "./KeyPair.ts"
import * as Crypto from "./Crypto.ts"
import { type CryptoIndex, indexOfCrypto } from "./CryptoNames.ts"
import type { PrimaryKey } from "../../PrimaryKey.ts"
import type { PrimaryChars } from "../characters.ts"
import { primaryCharsToUint8Array, publicKeyToPrimaryChars } from "../codec.ts"
import { toPrimaryKeyLength } from "./toPrimaryKeyLength.ts"
import { isUint8ArrayOfLength } from "../utils/isUint8Array.ts"
import isNumber from "../utils/isNumber.ts"
import last from "../utils/last.ts"
import type { Flavor } from "../utils/Flavor.ts"

export const NAME = "ECDSA" as const
export const INDEX = indexOfCrypto(NAME)
export const PRIVATE_KEY_LENGTH = 32
export const PUBLIC_KEY_X_LENGTH = 32
export const PUBLIC_KEY_LENGTH = 1 + PUBLIC_KEY_X_LENGTH // 1 byte flag + X coordinate
export const PRIMARY_KEY_LENGTH = toPrimaryKeyLength(PUBLIC_KEY_LENGTH)
export const SIGNATURE_LENGTH = 64
export type PublicKeyX = Flavor<Uint8Array, "PublicKeyX">
export type PublicKeyUncompressed = Flavor<Uint8Array, "PublicKeyUncompressed">

if (hashes.sha256 === undefined) {
  hashes.sha256 = sha256
}

const flags = [2, 3] as const
export type Flag = typeof flags[number]

export const displayPublicKey = Crypto.displayPublicKey
export const isPublicKeyDisplay = Crypto.isPublicKeyDisplay(PUBLIC_KEY_LENGTH)
export const isPrivateKey = Crypto.isPrivateKey(PRIVATE_KEY_LENGTH)
export const displayPrivateKey = Crypto.displayPrivateKey
export const isPrivateKeyDisplay = Crypto.isPrivateKeyDisplay(PRIVATE_KEY_LENGTH)
export const isSignature = Crypto.isSignature(SIGNATURE_LENGTH)
export const displaySignature = Crypto.displaySignature(SIGNATURE_LENGTH)
export const isSignatureDisplay = Crypto.isSignatureDisplay(SIGNATURE_LENGTH)
export const appendCryptoIndexToPrimaryChars = Crypto.appendCryptoIndexToPrimaryChars(INDEX)
export const splitPrimaryKeyAndCryptoIndex = Crypto.splitPrimaryKeyAndCryptoIndex(PRIMARY_KEY_LENGTH, INDEX)
export const sign = Crypto.sign(PRIVATE_KEY_LENGTH, signAsync)
export const verify = Crypto.verify(SIGNATURE_LENGTH, PUBLIC_KEY_LENGTH, secpVerify)
export const generateKeyPair = Crypto.generateKeyPair(NAME, getPublicKey, keygen)
export const keyPairFromPrivateKey = Crypto.keyPairFromPrivateKey(NAME, getPublicKey)
export const keyPairFromMnemonic = Crypto.keyPairFromMnemonic(NAME, keyPairFromPrivateKey)
export const derivePublicKeyFromXPub = Crypto.derivePublicKeyFromXPub(NAME)

export const isFlag = (value: unknown): value is Flag => {
  return isNumber(value) && flags.includes(value as Flag)
}

export const parseFlag = (s: string): Flag => {
  const flag = parseInt(s, 10)
  if (isFlag(flag) === false) {
    throw new Error("Invalid Flag")
  } 
  return flag
}

export const isPublicKey = (value: unknown): value is PublicKey => {
  return Crypto.isPublicKey(PUBLIC_KEY_LENGTH)(value) && isFlag(value[0])
}

export const isPublicKeyX = (value: unknown): value is PublicKeyX => {
  return isUint8ArrayOfLength(value, PUBLIC_KEY_X_LENGTH)
}

export const isPublicKeyUncompressed = (value: unknown): value is PublicKeyUncompressed => {
  return isUint8ArrayOfLength(value, 65) && (value as Uint8Array)[0] === 4
}

export const toPublicKeyUncompressed = (publicKey: PublicKey): PublicKeyUncompressed => {
  if (isPublicKey(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  // Convert to uncompressed format (65 bytes, starts with 04)
  const point = Point.fromBytes(publicKey)
  const uncompressed = point.toBytes(false)
  if (!isPublicKeyUncompressed(uncompressed)) {
    throw new Error("Failed to convert to uncompressed public key")
  }
  return uncompressed
}

export const fromPublicKeyUncompressed = (publicKeyUncompressed: PublicKeyUncompressed): PublicKey => {
  if (!isPublicKeyUncompressed(publicKeyUncompressed)) {
    throw new Error("Invalid PublicKeyUncompressed")
  }
  // Convert to compressed format (33 bytes, starts with 02 or 03)
  const point = Point.fromBytes(publicKeyUncompressed)
  const compressed = point.toBytes(true) // true = compressed
  if (!isPublicKey(compressed)) {
    throw new Error("Failed to convert to compressed public key")
  }
  return compressed
}

export const readFlagFromPublicKey = (publicKey: PublicKey): Flag => {
  const flag = publicKey[0]
  if (isFlag(flag) === false) {
    throw new Error("Invalid PublicKey flag")
  }
  return flag
}

export const readPublicKeyXFromPublicKey = (publicKey: PublicKey): PublicKeyX => {
  const publicKeyX = publicKey.subarray(1)
  if (isPublicKeyX(publicKeyX) === false) {
    throw new Error("Invalid PublicKeyX")
  }
  return publicKeyX
}

export const isPrimaryKey = (value: unknown): value is PrimaryKey => {
  return Crypto.isPrimaryKey(PRIMARY_KEY_LENGTH, INDEX)(value) && isFlag(parseFlag(last(value, 1)))
}

export const splitPublicKey = (publicKey: PublicKey): [Flag, PublicKeyX] => {
  if (isPublicKey(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  const flag = readFlagFromPublicKey(publicKey)
  const publicKeyX = readPublicKeyXFromPublicKey(publicKey)
  return [flag, publicKeyX]
}

export const splitPrimaryKey = (primaryKey: PrimaryKey): [PrimaryChars, Flag, CryptoIndex] => {
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const [primaryCharsAndFlag, index] = Crypto.splitPrimaryKeyAndCryptoIndex(PRIMARY_KEY_LENGTH, INDEX)(primaryKey)
  const flag = parseFlag(last(primaryCharsAndFlag))
  if (isFlag(flag) === false) {
    throw new Error("Invalid PrimaryKey flag")
  }
  const primaryChars = primaryCharsAndFlag.slice(0, -1)
  return [primaryChars, flag, index]
}

export const prependFlagToPublicKeyX = (arr: Uint8Array, flag: Flag): PublicKey => {
  return new Uint8Array([flag, ...arr])
}

export const appendFlagToPrimaryChars = (primaryChars: PrimaryChars, flag: Flag): PrimaryChars => {
  return `${ primaryChars }${ flag }`
}

export const publicKeyToPrimaryKey = (publicKey: PublicKey): PrimaryKey => {
  if (isPublicKey(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  const [flag, publicKeyX] = splitPublicKey(publicKey)
  return Crypto.appendCryptoIndexToPrimaryChars(INDEX)(appendFlagToPrimaryChars(publicKeyToPrimaryChars(publicKeyX), flag))
}

export const primaryKeyToPublicKey = (primaryKey: PrimaryKey): PublicKey => {
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const [primaryChars, flag] = splitPrimaryKey(primaryKey)
  return prependFlagToPublicKeyX(primaryCharsToUint8Array(primaryChars), flag)
}
