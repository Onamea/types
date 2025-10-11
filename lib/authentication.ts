import { getPublicKey, signAsync, verify as secpVerify, utils } from "@noble/secp256k1"
import { sha256 } from "@noble/hashes/sha2"
import { utf8ToBytes, hexToBytes } from "@noble/hashes/utils"
import { type PublicKey, type PrivateKey, type KeyPair, primaryKeyToPublicKey  } from "../PublicKey.ts"
import type { PrimaryKey } from "../PrimaryKey.ts"
import type { Name } from "../Name.ts"
import { type HexString, isHexString } from "./utils/hex.ts"
import { type Hash, createHash } from "./Hash.ts"

export type Signature = HexString

export const isSignature = (value: unknown): value is Signature => {
  return isHexString(value) && value.length === 128
}

const serialize = (primaryKey: PrimaryKey, name: Name) : string => {
  const delimiter = "|"
  return [
    primaryKey,
    name
  ].join(delimiter)
}

const digest = (primaryKey: PrimaryKey, name: Name) => {
  return sha256(utf8ToBytes(serialize(primaryKey, name)))
}

export const sign = async (primaryKey: PrimaryKey, name: Name, privateKey: Uint8Array): Promise<Signature> => {
  const messageHash = digest(primaryKey, name)
  const signature = await signAsync(messageHash, privateKey)
  return signature.toCompactHex()
}

export const verify = (primaryKey: PrimaryKey, name: Name, signature: Signature): boolean => {
  const messageHash = digest(primaryKey, name)
  return secpVerify(
    hexToBytes(signature),
    messageHash, 
    primaryKeyToPublicKey(primaryKey)
  )
}

export const signMessage = async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  const signature = await signAsync(hexToBytes(hash), privateKey)
  return signature.toCompactHex()
}

export const verifyMessage = async (message: string, hash: Hash, signature: Signature, publicKey: PublicKey): Promise<boolean> => {
  const messageHash = await createHash(message)
  if (messageHash !== hash) return false
  return secpVerify(
    hexToBytes(signature),
    hexToBytes(hash), 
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