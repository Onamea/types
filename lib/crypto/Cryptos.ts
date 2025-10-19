import { create as createCryptoEd25519 } from "./Crypto_Ed25519.ts"
import { create as createCryptoECDSA } from "./Crypto_ECDSA.ts"
import { create as createCryptoSchnorr } from "./Crypto_Schnorr.ts"
import type { KeyPair as KeyPair_Ed25519, Signature as Signature_Ed25519 } from "./Signature_Ed25519.ts"
import type { KeyPair as KeyPair_ECDSA, Signature as Signature_ECDSA } from "./Signature_ECDSA.ts"
import type { KeyPair as KeyPair_Schnorr, Signature as Signature_Schnorr } from "./Signature_Schnorr.ts"
import type { CryptoIndex, CryptoName } from "./CryptoNames.ts"
import type { PrimaryChars, PrimaryKey } from "../../PrimaryKey.ts"
//import type { Fingerprint } from "../Fingerprint.ts"
import type { Hash } from "../Hash.ts"
import type { HexString } from "../Hex.ts"

type Crypto = ReturnType<typeof createCryptoEd25519> | ReturnType<typeof createCryptoECDSA> | ReturnType<typeof createCryptoSchnorr>
const cryptos: Record<CryptoName, Crypto> = {
  Ed25519: createCryptoEd25519(),
  ECDSA: createCryptoECDSA(),
  Schnorr: createCryptoSchnorr()
}

export type KeyPair = KeyPair_Ed25519 | KeyPair_ECDSA | KeyPair_Schnorr
export type PublicKey = KeyPair["publicKey"]
export type PrivateKey = KeyPair["privateKey"]
export type Signature = Signature_Ed25519 | Signature_ECDSA | Signature_Schnorr

export const isPublicKey = (name: CryptoName, value: unknown): value is PublicKey => {
  return cryptos[name].isPublicKey(value)
}
export const isPrivateKey = (name: CryptoName, value: unknown): value is PrivateKey => {
  return cryptos[name].isPrivateKey(value) 
}
export const isPrimaryKey = (name: CryptoName, value: unknown): value is PrimaryKey => {
  return cryptos[name].isPrimaryKey(value)
}
export const appendCryptoIndexToPrimaryChars = (name: CryptoName, primaryChars: PrimaryChars): PrimaryKey => {
  return cryptos[name].appendCryptoIndexToPrimaryChars(primaryChars)
}
export const removeCryptoIndexFromPrimaryKey = (name: CryptoName, primaryKey: PrimaryKey): PrimaryChars => {
  return cryptos[name].removeCryptoIndexFromPrimaryKey(primaryKey)
}
export const publicKeyToPrimaryKey = (name: CryptoName, publicKey: PublicKey): PrimaryKey => {
  return cryptos[name].publicKeyToPrimaryKey(publicKey)
}
export const primaryKeyToPublicKey = (name: CryptoName, primaryKey: PrimaryKey): PublicKey => {
  return cryptos[name].primaryKeyToPublicKey(primaryKey)
}
export const splitPrimaryKeyAndCryptoIndex = (name: CryptoName, primaryKey: PrimaryKey): [PrimaryChars, CryptoIndex] => {
  return cryptos[name].splitPrimaryKeyAndCryptoIndex(primaryKey)
}
/*
export const publicKeyToFingerprint = async (name: CryptoName, publicKey: PublicKey): Promise<Fingerprint> => {
  // TODO: Check length of PublicKey matches expected length for the crypto
  return await cryptos[name].publicKeyToFingerprint(publicKey)
}
*/
export const displayPublicKey = (name: CryptoName, publicKey: PublicKey): HexString => {
  return cryptos[name].displayPublicKey(publicKey)
}
export const displayPrivateKey = (name: CryptoName, privateKey: PrivateKey): HexString => {
  return cryptos[name].displayPrivateKey(privateKey)
}
export const isSignature = (name: CryptoName, value: unknown): value is Signature => {
  return cryptos[name].isSignature(value)
}
export const sign = async (name: CryptoName, hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  return await cryptos[name].sign(hash, privateKey)
}
export const verify = async (name: CryptoName, hash: Hash, signature: Signature, publicKey: PublicKey): Promise<boolean> => {
  return await cryptos[name].verify(hash, signature, publicKey)
}
export const generateKeyPair = async (name: CryptoName): Promise<KeyPair> => {
  return await cryptos[name].generateKeyPair()
}
export const keyPairFromPrivateKey = (name: CryptoName, privateKey: PrivateKey): KeyPair => {
  return cryptos[name].keyPairFromPrivateKey(privateKey)
} 