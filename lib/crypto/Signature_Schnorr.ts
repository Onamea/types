import { schnorr } from '@noble/secp256k1'
import { type HexString, isHexString, fromHex, toHex } from "../Hex.ts"
import { type Hash, isHash } from "../Hash.ts"

const { getPublicKey, signAsync, verify: secpVerify, keygen } = schnorr

export const NAME = "Schnorr" as const
export const PUBLIC_KEY_LENGTH = 32
export const PRIVATE_KEY_LENGTH = 32
export type PublicKey = Uint8Array
export type PrivateKey = Uint8Array
export type Signature = HexString
export type KeyPair = {
  cryptoName: typeof NAME
  publicKey: PublicKey
  privateKey: PrivateKey
}

export const isSignature = (value: unknown): value is Signature => {
  return isHexString(value) && value.length === 128
}

export const sign = async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  if (!isHash(hash)) throw new Error("Invalid hash")
  return toHex(await signAsync(fromHex(hash), privateKey))
}

export const verify = (hash: Hash, signature: Signature, publicKey: PublicKey): boolean => {
  if (!isHash(hash)) throw new Error("Invalid hash")
  return secpVerify(
    fromHex(signature),
    fromHex(hash), 
    publicKey
  )
}

export const generateKeyPair = (): KeyPair => {
  const { secretKey: privateKey, publicKey } = keygen()
  return { cryptoName: NAME, publicKey, privateKey }
}

export const keyPairFromPrivateKey = (privateKey: PrivateKey): KeyPair => {
  const publicKey = getPublicKey(privateKey)
  return { cryptoName: NAME, publicKey, privateKey }
}