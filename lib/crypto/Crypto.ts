import type { Bytes, ECDSASignOpts, ECDSAVerifyOpts } from "@noble/secp256k1"
import { generateMnemonic, mnemonicToSeedSync } from "@scure/bip39"
import { wordlist } from "@scure/bip39/wordlists/english.js"
import { HDKey } from "@scure/bip32"
import type { CryptoIndex, CryptoName } from "./CryptoNames.ts"
import { parseCryptoIndex } from "./CryptoNames.ts"
import type { PrimaryKey } from "../../PrimaryKey.ts"
import { type PrimaryChars, isPrimaryChars } from "../characters.ts"
import { primaryCharsToUint8Array, publicKeyToPrimaryChars } from "../codec.ts"
import { isUint8ArrayOfLength } from "../utils/isUint8Array.ts"
import { fromHex, type HexString, toHex } from "../Hex.ts"
import type { XPub } from "./XPub.ts"
import last from "../utils/last.ts"
import { type Hash, isHash } from "../Hash.ts"

export type PublicKey = Uint8Array
export type PublicKeyDisplay = HexString
export type PrivateKey = Uint8Array
export type PrivateKeyDisplay = HexString
export type Mnemonic = string
export type KeyPair = {
  cryptoName: CryptoName
  publicKey: PublicKey
  privateKey: PrivateKey
  mnemonic?: Mnemonic
}
export type Signature = Uint8Array
export type SignatureDisplay = HexString

export const isPublicKey = (length: number) => (value: unknown): value is PublicKey => {
  return isUint8ArrayOfLength(value, length)
}

export const isPrivateKey = (length: number) => (value: unknown): value is PrivateKey => {
  return isUint8ArrayOfLength(value, length)
}

export const publicKeyToPrimaryKey = (length: number, index: CryptoIndex) => (publicKey: PublicKey): PrimaryKey => {
  if (isPublicKey(length)(publicKey) === false) {
    throw new Error("Invalid PublicKey")
  }
  return appendCryptoIndexToPrimaryChars(index)(publicKeyToPrimaryChars(publicKey))
}

export const primaryKeyToPublicKey = (length: number, index: CryptoIndex) => (primaryKey: PrimaryKey): PublicKey => {
  if (isPrimaryKey(length, index)(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const primaryChars = primaryKey.slice(0, -1)
  return primaryCharsToUint8Array(primaryChars)
}

export const displayPublicKey = (publicKey: PublicKey): PublicKeyDisplay => {
  return toHex(publicKey)
}

export const displayPrivateKey = (privateKey: PublicKey): PrivateKeyDisplay => {
  return toHex(privateKey)
}

export const isSignature = (length: number) => (value: unknown): value is Signature => {
  return isUint8ArrayOfLength(value, length)
}

export const displaySignature = (signature: Signature): SignatureDisplay => {
  return toHex(signature)
}

export const isPrimaryKey = (length: number, index: CryptoIndex) => (value: unknown): value is PrimaryKey => {
  return isPrimaryChars(value) && value.length === length && parseCryptoIndex(last(value)) === index
}

export const appendCryptoIndexToPrimaryChars = (index: CryptoIndex) => (primaryChars: PrimaryChars): PrimaryKey => {
  return primaryChars + index.toString()
}

export const splitPrimaryKeyAndCryptoIndex = (length: number, index: CryptoIndex) => (primaryKey: PrimaryKey): [PrimaryChars, CryptoIndex] => {
  if (isPrimaryKey(length, index)(primaryKey) === false) {
    throw new Error("Invalid PrimaryKey")
  }
  const indexString = last(primaryKey)
  if (indexString !== index.toString()) {
    throw new Error("Invalid Crypto index in PrimaryKey")
  }
  const primaryChars = primaryKey.slice(0, -1)
  return [primaryChars, index]
}

type Sign = ((message: Bytes, secretKey: Bytes, opts?: ECDSASignOpts) => Promise<Bytes>) | ((message: Bytes, secretKey: Bytes, auxRand?: Bytes) => Promise<Bytes>) 
export const sign = (length: number, sign: Sign) => async (hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  if (!isHash(hash)) throw new Error("Invalid Hash")
  if (!isPrivateKey(length)(privateKey)) throw new Error("Invalid PrivateKey")
  return await sign(fromHex(hash), privateKey)
}

type Verify = ((signature: Bytes, message: Bytes, publicKey: Bytes, opts?: ECDSAVerifyOpts) => boolean) | ((s: Bytes, m: Bytes, p: Bytes) => boolean)
export const verify = (signatureLength: number, publicKeyLength: number, verify: Verify) => (hash: Hash, signature: Signature, publicKey: PublicKey): boolean => {
  if (isHash(hash) === false) throw new Error("Invalid Hash")
  if (isSignature(signatureLength)(signature) === false) throw new Error("Invalid Signature")
  if (isPublicKey(publicKeyLength)(publicKey) === false) throw new Error("Invalid PublicKey")
  return verify(
    signature,
    fromHex(hash), 
    publicKey
  )
}

export const generateKeyPair = (cryptoName: CryptoName, getPublicKey: (privKey: Bytes, isCompressed?: boolean) => Bytes, keygen: () => { secretKey: PrivateKey, publicKey: PublicKey }) => (mnemonicLength?: 12 | 24): KeyPair => {
  if (mnemonicLength) {
    const strength = mnemonicLength === 12 ? 128 : 256
    const mnemonic = generateMnemonic(wordlist, strength)
    const seed = mnemonicToSeedSync(mnemonic)
    const hdkey = HDKey.fromMasterSeed(seed)
    const privateKey = hdkey.privateKey
    if (!privateKey) throw new Error("Failed to derive private key")
    const publicKey = getPublicKey(privateKey)
    return { cryptoName, publicKey, privateKey, mnemonic }
  } else {
    const { secretKey: privateKey, publicKey } = keygen()
    return { cryptoName, publicKey, privateKey }
  } 
}

export const generateXPub = (cryptoName: CryptoName) => (mnemonic: Mnemonic): XPub => {
  if (cryptoName === "Ed25519") throw new Error("generateXPub not implemented for Ed25519")
  const seed = mnemonicToSeedSync(mnemonic)
  const hdkey = HDKey.fromMasterSeed(seed)
  return hdkey.publicExtendedKey
}

export const derivePublicKeyFromXPub = (cryptoName: CryptoName) => (xpub: XPub, index: number): PublicKey => {
  if (cryptoName === "Ed25519") throw new Error("derivePublicKeyFromXPub not implemented for Ed25519")
  const hdkey = HDKey.fromExtendedKey(xpub)
  const childKey = hdkey.deriveChild(index)
  if (childKey.publicKey === null) {
    throw new Error("Failed to derive child public key")
  }
  const publicKey = cryptoName === "Schnorr" ? childKey.publicKey.slice(1) : childKey.publicKey
  return publicKey
}

export const keyPairFromPrivateKey = (cryptoName: CryptoName, getPublicKey: (privKey: Bytes, isCompressed?: boolean) => Bytes) => (privateKey: PrivateKey): KeyPair => {
  const publicKey = getPublicKey(privateKey)
  return { cryptoName, publicKey, privateKey }
}