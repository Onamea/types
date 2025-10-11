import { getPublicKey, signAsync, verify as secpVerify, utils } from "@noble/secp256k1"
import { hexToBytes } from "@noble/hashes/utils"
import type { PublicKey, PrivateKey, KeyPair  } from "../PublicKey.ts"
import { type HexString, isHexString } from "./utils/hex.ts"
import stringToUint8Array from "./utils/stringToUint8Array.ts";

export type Signature = HexString

export const isSignature = (value: unknown): value is Signature => {
  return isHexString(value) && value.length === 128
}

export const sign = async (message: string, privateKey: PrivateKey): Promise<Signature> => {
  return (await signAsync(stringToUint8Array(message), privateKey)).toCompactHex()
}

export const verify = (message: string, signature: Signature, publicKey: PublicKey): boolean => {
  return secpVerify(
    hexToBytes(signature),
    stringToUint8Array(message), 
    publicKey
  )
}

export const generateKeyPair = (): KeyPair => {
  const privateKey = utils.randomPrivateKey()
  return keyPairFromPrivateKey(privateKey)
}

export const keyPairFromPrivateKey = (privateKey: PrivateKey): KeyPair => {
  const publicKey = getPublicKey(privateKey)
  return [publicKey, privateKey]
}