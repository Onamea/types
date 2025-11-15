import { schnorr } from '@noble/secp256k1'
import { cryptoNames } from "./CryptoNames.ts"
import type { PublicKey, PrivateKey, KeyPair, Signature } from "./Crypto.ts"
import * as Crypto from "./Crypto.ts"
import { fromHex } from "../Hex.ts"
import { type Hash, isHash } from "../Hash.ts"
import { toPrimaryKeyLength } from "./toPrimaryKeyLength.ts"

const { getPublicKey, signAsync, verify: secpVerify, keygen } = schnorr

export const NAME = "Schnorr" as const
export const INDEX = cryptoNames.indexOf(NAME)
export const PUBLIC_KEY_LENGTH = 32
export const PRIVATE_KEY_LENGTH = 32
export const SIGNATURE_LENGTH = 64
export const PRIMARY_KEY_LENGTH = toPrimaryKeyLength(PUBLIC_KEY_LENGTH)

export const isPublicKey = Crypto.isPublicKey(PUBLIC_KEY_LENGTH)
export const isPrivateKey = Crypto.isPrivateKey(PRIVATE_KEY_LENGTH)
export const publicKeyToPrimaryKey = Crypto.publicKeyToPrimaryKey(PUBLIC_KEY_LENGTH, INDEX)
export const primaryKeyToPublicKey = Crypto.primaryKeyToPublicKey(PRIMARY_KEY_LENGTH, INDEX)
export const displayPublicKey = Crypto.displayPublicKey
export const displayPrivateKey = Crypto.displayPrivateKey
export const isSignature = Crypto.isSignature(SIGNATURE_LENGTH)
export const isPrimaryKey = Crypto.isPrimaryKey(PRIMARY_KEY_LENGTH, INDEX)
export const appendCryptoIndexToPrimaryChars = Crypto.appendCryptoIndexToPrimaryChars(INDEX)
export const splitPrimaryKeyAndCryptoIndex = Crypto.splitPrimaryKeyAndCryptoIndex(PRIMARY_KEY_LENGTH, INDEX)

export const sign = async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  if (!isHash(hash)) throw new Error("Invalid hash")
  return await signAsync(fromHex(hash), privateKey)
}

export const verify = (hash: Hash, signature: Signature, publicKey: PublicKey): boolean => {
  if (!isHash(hash)) throw new Error("Invalid hash")
  return secpVerify(
    signature,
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
