import { getPublicKey, hashes } from "@noble/ed25519"
import { sha512 } from '@noble/hashes/sha512'
import { type Hash, isHash } from "../Hash.ts"
import { type HexString, isHexString, fromHex, toHex } from "../Hex.ts"

export const NAME = "Ed25519" as const
export const PUBLIC_KEY_LENGTH = 32
export const PRIVATE_KEY_LENGTH = 48
export type PublicKey = Uint8Array
export type PrivateKey = Uint8Array
export type Signature = HexString
export type KeyPair = {
  cryptoName: typeof NAME 
  publicKey: PublicKey
  privateKey: PrivateKey
}

if (hashes.sha512 === undefined) {
  hashes.sha512 = sha512
}

const toBuffer = (arr: Uint8Array): ArrayBuffer => {
  return new Uint8Array(arr).buffer
}

export const isSignature = (value: unknown): value is Signature => {
  return isHexString(value) && value.length === 128
}

export const sign = async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {

  if (!isHash(hash)) throw new Error("Invalid hash")

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    toBuffer(privateKey),
    "Ed25519",
    false,
    ["sign"]
  )

  const signatureBuffer = await crypto.subtle.sign(
    "Ed25519",
    cryptoKey,
    toBuffer(fromHex(hash))
  )

  const signatureArray = new Uint8Array(signatureBuffer)
  return toHex(signatureArray) as Signature
}

export const verify = async (hash: Hash, signature: Signature, publicKey: PublicKey): Promise<boolean> => {

  if (!isHash(hash)) throw new Error("Invalid hash")

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    toBuffer(publicKey),
    "Ed25519",
    false,
    ["verify"]
  )

  const isValid = await crypto.subtle.verify(
    "Ed25519",
    cryptoKey,
    toBuffer(fromHex(signature)),
    toBuffer(fromHex(hash))
  )

  return isValid
}

export const generateKeyPair = async (): Promise<KeyPair> => {

  // Generate Ed25519 key pair using WebCrypto
  const keyPair = await crypto.subtle.generateKey(
    "Ed25519",
    true,
    ["sign", "verify"]
  ) as CryptoKeyPair

  // Export public key as raw Uint8Array
  const publicKeyRaw = await crypto.subtle.exportKey("raw", keyPair.publicKey)
  const publicKey = new Uint8Array(publicKeyRaw)

  // Export private key as pkcs8 Uint8Array
  const privateKeyRaw = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey)
  const privateKey = new Uint8Array(privateKeyRaw)

  return { cryptoName: NAME, publicKey, privateKey }
}

export const keyPairFromPrivateKey = (privateKey: PrivateKey): KeyPair => {
  const publicKey = getPublicKey(privateKey.slice(-32))
  return { cryptoName: NAME, publicKey, privateKey }
}
