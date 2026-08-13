import { getPublicKey, hashes } from "@noble/ed25519"
import { sha512 } from "@noble/hashes/sha2.js"
import { indexOfCrypto } from "./CryptoNames.ts"
import { type PublicKey, type PrivateKey, type PrivateKeyDisplay, type KeyPairDisplay, displayKeyPair } from "./KeyPair.ts"
import type { Signature } from "./Crypto.ts"
import * as Crypto from "./Crypto.ts"
import { toPrimaryKeyLength } from "./toPrimaryKeyLength.ts"
import { type HexString, fromHex, isHexString } from "../Hex.ts"
import { type Hash, isHash } from "../Hash.ts"
import toBuffer from "../utils/toBuffer.ts"

export const NAME = "Ed25519" as const
export const INDEX = indexOfCrypto(NAME)
export const PUBLIC_KEY_LENGTH = 32
export const PRIVATE_KEY_LENGTH = 48
export const SIGNATURE_LENGTH = 64
export const PRIMARY_KEY_LENGTH = toPrimaryKeyLength(PUBLIC_KEY_LENGTH)

if (hashes.sha512 === undefined) {
  hashes.sha512 = sha512
}

export const isPublicKey = Crypto.isPublicKey(PUBLIC_KEY_LENGTH)
export const displayPublicKey = Crypto.displayPublicKey
export const isPublicKeyDisplay = Crypto.isPublicKeyDisplay(PUBLIC_KEY_LENGTH)
export const isPrivateKey = Crypto.isPrivateKey(PRIVATE_KEY_LENGTH)
export const displayPrivateKey = Crypto.displayPrivateKey
export const isPrivateKeyDisplay = Crypto.isPrivateKeyDisplay(PRIVATE_KEY_LENGTH)
export const publicKeyToPrimaryKey = Crypto.publicKeyToPrimaryKey(PUBLIC_KEY_LENGTH, INDEX)
export const primaryKeyToPublicKey = Crypto.primaryKeyToPublicKey(PRIMARY_KEY_LENGTH, INDEX)
export const isSignature = Crypto.isSignature(SIGNATURE_LENGTH)
export const displaySignature = Crypto.displaySignature(SIGNATURE_LENGTH)
export const isSignatureDisplay = Crypto.isSignatureDisplay(SIGNATURE_LENGTH)
export const isPrimaryKey = Crypto.isPrimaryKey(PRIMARY_KEY_LENGTH, INDEX)
export const appendCryptoIndexToPrimaryChars = Crypto.appendCryptoIndexToPrimaryChars(INDEX)
export const splitPrimaryKeyAndCryptoIndex = Crypto.splitPrimaryKeyAndCryptoIndex(PRIMARY_KEY_LENGTH, INDEX)
export const derivePublicKeyFromXPub = Crypto.derivePublicKeyFromXPub(NAME)

export const sign = async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {

  if (isHash(hash) === false) throw new Error("Invalid Hash")
  if (isPrivateKey(privateKey) === false) throw new Error("Invalid PrivateKey")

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

  return new Uint8Array(signatureBuffer)
}

export const verify = async (hash: Hash, signature: Signature, publicKey: PublicKey): Promise<boolean> => {

  if (isHash(hash) === false) throw new Error("Invalid Hash")
  if (isSignature(signature) === false) throw new Error("Invalid Signature")
  if (isPublicKey(publicKey) === false) throw new Error("Invalid PublicKey")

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
    toBuffer(signature),
    toBuffer(fromHex(hash as HexString))
  )

  return isValid
}

export const generateKeyPair = async (): Promise<KeyPairDisplay> => {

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

  return displayKeyPair({ cryptoName: NAME, publicKey, privateKey })
}

const keyPairFromPrivateKey_ = Crypto.keyPairFromPrivateKey(NAME, getPublicKey)
export const keyPairFromPrivateKey = (privateKeyDisplay: PrivateKey | PrivateKeyDisplay): KeyPairDisplay => {
  let privateKey: PrivateKey
  if (isHexString(privateKeyDisplay)) {
    privateKey = fromHex(privateKeyDisplay)
  } else {
    privateKey = privateKeyDisplay as PrivateKey
  }
  const keyPair = keyPairFromPrivateKey_(privateKey.slice(-32))
  return { ...keyPair, privateKey, privateKeyDisplay: displayPrivateKey(privateKey) }
}
export const keyPairFromMnemonic = Crypto.keyPairFromMnemonic(NAME, keyPairFromPrivateKey)
