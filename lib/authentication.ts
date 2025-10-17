import { getPublicKey, signAsync, verify as secpVerify, utils } from "@noble/secp256k1"
import { hexToBytes } from "@noble/hashes/utils"
import type { PublicKey, PrivateKey, KeyPair  } from "../PublicKey.ts"
import { type HexString, isHexString, fromHex } from "./utils/hex.ts"
import { type Hash, isHash } from "./Hash.ts"

export type Signature = HexString

export const isSignature = (value: unknown): value is Signature => {
  return isHexString(value) && value.length === 128
}

export const sign = async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  return (await signAsync(fromHex(hash), privateKey)).toCompactHex()
}

export const verify = (hash: Hash, signature: Signature, publicKey: PublicKey): boolean => {
  if (!isHash(hash)) throw new Error("Invalid hash")
  return secpVerify(
    hexToBytes(signature),
    fromHex(hash), 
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