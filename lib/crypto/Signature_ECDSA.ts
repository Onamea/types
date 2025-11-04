import { getPublicKey, signAsync, verify as secpVerify, keygen, hashes } from "@noble/secp256k1"
import { sha256 } from "@noble/hashes/sha2"
import { type HexString, isHexString, fromHex, toHex } from "../Hex.ts"
import { type Hash, isHash } from "../Hash.ts"

export const NAME = "ECDSA" as const
export const PRIVATE_KEY_LENGTH = 32
export const PUBLIC_KEY_X_LENGTH = 32
export const PUBLIC_KEY_LENGTH = 1 + PUBLIC_KEY_X_LENGTH // 1 byte flag + X coordinate
export type PrivateKey = Uint8Array
export type PublicKey = Uint8Array
export type PublicKeyX = Uint8Array
export type KeyPair = {
  cryptoName: typeof NAME 
  publicKey: PublicKey
  privateKey: PrivateKey
}
export type Signature = HexString

if (hashes.sha256 === undefined) {
  hashes.sha256 = sha256
}

// TODO: Extract signature length per crypto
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
  // TODO: Uncompressed key generation
  const { secretKey: privateKey, publicKey } = keygen()
  return { cryptoName: NAME, publicKey, privateKey }
}

export const keyPairFromPrivateKey = (privateKey: PrivateKey): KeyPair => {
  const publicKey = getPublicKey(privateKey)
  return { cryptoName: NAME, publicKey, privateKey }
}