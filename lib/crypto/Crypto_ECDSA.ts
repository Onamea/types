import { createCrypto } from "./createCrypto.ts"
import type { CryptoIndex } from "./CryptoNames.ts"
import type { PrimaryChars, PrimaryKey } from "../../PrimaryKey.ts"
import type { PublicKey, PublicKeyX } from "./Signature_ECDSA.ts"
export type { PublicKey, PrivateKey, KeyPair, Signature } from "./Signature_ECDSA.ts"
import { NAME, PRIVATE_KEY_LENGTH, PUBLIC_KEY_LENGTH, PUBLIC_KEY_X_LENGTH, isSignature, sign, verify, generateKeyPair, keyPairFromPrivateKey } from "./Signature_ECDSA.ts"
import { primaryCharsToUint8Array, publicKeyToPrimaryChars } from "../codec.ts"
import { isUint8ArrayOfLength } from "../utils/isUint8Array.ts"
import isNumber from "../utils/isNumber.ts"
import last from "../utils/last.ts"

const flags = [2, 3] as const
export type Flag = typeof flags[number]
// TODO
//export type PublicKeyUncompressed = Uint8Array

const crypto = createCrypto({ 
  name: NAME,
  publicKeyLength: PUBLIC_KEY_LENGTH,
  privateKeyLength: PRIVATE_KEY_LENGTH
})

const isFlag = (value: unknown): value is Flag => {
  return isNumber(value) && flags.includes(value as Flag)
}

const parseFlag = (s: string): Flag => {
  const flag = parseInt(s, 10)
  if (isFlag(flag) === false) {
    throw new Error("Invalid Flag")
  } 
  return flag
}

const isPublicKey = (value: unknown): value is PublicKey => {
  return crypto.isPublicKey(value) && isFlag(value[0])
}

const isPublicKeyX = (value: unknown): value is PublicKeyX => {
  return isUint8ArrayOfLength(value, PUBLIC_KEY_X_LENGTH)
}

const readFlagFromPublicKey = (publicKey: PublicKey): Flag => {
  const flag = publicKey[0]
  if (isFlag(flag) === false) {
    throw new Error("Invalid PublicKey flag")
  }
  return flag
}

const readPublicKeyXFromPublicKey = (publicKey: PublicKey): PublicKeyX => {
  const publicKeyX = publicKey.subarray(1)
  if (isPublicKeyX(publicKeyX) === false) {
    throw new Error("Invalid PublicKeyX")
  }
  return publicKeyX
}

const isPrimaryKey = (value: unknown): value is PrimaryKey => {
  return crypto.isPrimaryKey(value) && isFlag(parseFlag(last(value, 1)))
}

const splitPublicKey = (publicKey: PublicKey): [Flag, PublicKeyX] => {
  if (isPublicKey(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  const flag = readFlagFromPublicKey(publicKey)
  const publicKeyX = readPublicKeyXFromPublicKey(publicKey)
  return [flag, publicKeyX]
}

const splitPrimaryKey = (primaryKey: PrimaryKey): [PrimaryChars, Flag, CryptoIndex] => {
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const [primaryCharsAndFlag, index] = crypto.splitPrimaryKeyAndCryptoIndex(primaryKey)
  const flag = parseFlag(last(primaryCharsAndFlag))
  if (isFlag(flag) === false) {
    throw new Error("Invalid PrimaryKey flag")
  }
  const primaryChars = primaryCharsAndFlag.slice(0, -1)
  return [primaryChars, flag, index]
}

const prependFlagToPublicKeyX = (arr: Uint8Array, flag: Flag): PublicKey => {
  return new Uint8Array([flag, ...arr])
}

const appendFlagToPrimaryChars = (primaryChars: PrimaryChars, flag: Flag): PrimaryChars => {
  return `${ primaryChars }${ flag }`
}

const publicKeyToPrimaryKey = (publicKey: PublicKey): PrimaryKey => {
  if (isPublicKey(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  const [flag, publicKeyX] = splitPublicKey(publicKey)
  return crypto.appendCryptoIndexToPrimaryChars(appendFlagToPrimaryChars(publicKeyToPrimaryChars(publicKeyX), flag))
}

const primaryKeyToPublicKey = (primaryKey: PrimaryKey): PublicKey => {
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const [primaryChars, flag] = splitPrimaryKey(primaryKey)
  return prependFlagToPublicKeyX(primaryCharsToUint8Array(primaryChars), flag)
}

export const create = () => {
  return {
    ...crypto,
    isPrimaryKey,
    isPublicKey,
    publicKeyToPrimaryKey,
    primaryKeyToPublicKey,
    isSignature,
    sign,
    verify,
    generateKeyPair,
    keyPairFromPrivateKey
  } 
}

// TODO
/*
export const isPublicKeyUncompressed = PublicKeyBase.isPublicKey(PUBLIC_KEY_LENGTH)
export const toPublicKeyUncompressed = (publicKey: PublicKey): PublicKeyUncompressed => {}
export const fromPublicKeyUncompressed = (publicKeyUncompressed: PublicKeyUncompressed): PublicKey => {}
*/
