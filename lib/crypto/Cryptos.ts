import type { CryptoIndex, CryptoName } from "./CryptoNames.ts"
import * as Crypto_Ed25519 from "./Crypto_Ed25519.ts"
import * as Crypto_ECDSA from "./Crypto_ECDSA.ts"
import * as Crypto_Schnorr from "./Crypto_Schnorr.ts"
import type { Signature, SignatureDisplay } from "./Crypto.ts"
import { type PublicKey, type PublicKeyDisplay, type PrivateKey, type PrivateKeyDisplay, type KeyPairDisplay, fromPrivateKeyDisplay } from "./KeyPair.ts"
import { type Mnemonic, type MnemonicDisplay, type MnemonicLength, type MnemonicPassphrase, fromMnemonicDisplay, isMnemonicDisplay } from "./Mnemonic.ts"
import type { XPub } from "./XPub.ts"
import type { PrimaryChars } from "../characters.ts"
import type { PrimaryKey } from "../../PrimaryKey.ts"
import type { Hash } from "../Hash.ts"

export type { Signature, SignatureDisplay } from "./Crypto.ts"

type Crypto = typeof Crypto_Ed25519 | typeof Crypto_ECDSA | typeof Crypto_Schnorr
const cryptos: Record<CryptoName, Crypto> = {
  Ed25519: Crypto_Ed25519,
  ECDSA: Crypto_ECDSA,
  Schnorr: Crypto_Schnorr
}

export const isPublicKeyByCryptoName = (name: CryptoName, value: unknown): value is PublicKey => {
  return cryptos[name].isPublicKey(value)
}

export const displayPublicKeyByCryptoName = (name: CryptoName, publicKey: PublicKey): PublicKeyDisplay => {
  return cryptos[name].displayPublicKey(publicKey)
}

export const isPublicKeyDisplayByCryptoName = (name: CryptoName, value: unknown): value is PublicKeyDisplay => {
  return cryptos[name].isPublicKeyDisplay(value)
}

export const isPrivateKeyByCryptoName = (name: CryptoName, value: unknown): value is PrivateKey => {
  return cryptos[name].isPrivateKey(value) 
}

export const displayPrivateKeyByCryptoName = (name: CryptoName, privateKey: PrivateKey): PrivateKeyDisplay => {
  return cryptos[name].displayPrivateKey(privateKey)
}

export const isPrivateKeyDisplayByCryptoName = (name: CryptoName, value: unknown): value is PrivateKeyDisplay => {
  return cryptos[name].isPrivateKeyDisplay(value)
}

export const isPrimaryKeyByCryptoName = (name: CryptoName, value: unknown): value is PrimaryKey => {
  return cryptos[name].isPrimaryKey(value)
}

export const appendCryptoIndexToPrimaryChars = (name: CryptoName, primaryChars: PrimaryChars): PrimaryKey => {
  return cryptos[name].appendCryptoIndexToPrimaryChars(primaryChars)
}

export const publicKeyToPrimaryKey = (name: CryptoName, publicKey: PublicKey): PrimaryKey => {
  return cryptos[name].publicKeyToPrimaryKey(publicKey)
}

export const primaryKeyToPublicKeyForCrypto = (name: CryptoName, primaryKey: PrimaryKey): PublicKey => {
  return cryptos[name].primaryKeyToPublicKey(primaryKey)
}

export const splitPrimaryKeyAndCryptoIndex = (name: CryptoName, primaryKey: PrimaryKey): [PrimaryChars, CryptoIndex] => {
  return cryptos[name].splitPrimaryKeyAndCryptoIndex(primaryKey)
}

export const isSignatureByCryptoName = (name: CryptoName, value: unknown): value is Signature => {
  return cryptos[name].isSignature(value)
}

export const displaySignatureByCryptoName = (name: CryptoName, signature: Signature): SignatureDisplay => {
  return cryptos[name].displaySignature(signature)
}

export const isSignatureDisplayByCryptoName = (name: CryptoName, value: unknown): value is SignatureDisplay => {
  return cryptos[name].isSignatureDisplay(value)
}

export const sign = async (name: CryptoName, hash: Hash, privateKey: PrivateKey): Promise<Signature> => {
  return await cryptos[name].sign(hash, privateKey)
}

export const verify = async (name: CryptoName, hash: Hash, signature: Signature, publicKey: PublicKey): Promise<boolean> => {
  return await cryptos[name].verify(hash, signature, publicKey)
}

export const generateKeyPair = async (name: CryptoName, length?: MnemonicLength, mnemonicPassphrase?: MnemonicPassphrase): Promise<KeyPairDisplay> => {
  return await cryptos[name].generateKeyPair(length, mnemonicPassphrase)
}

export const keyPairFromPrivateKey = (name: CryptoName, privateKeyDisplay: PrivateKey | PrivateKeyDisplay): KeyPairDisplay => {
  const privateKey = isPrivateKeyDisplayByCryptoName(name, privateKeyDisplay) ? fromPrivateKeyDisplay(privateKeyDisplay) : privateKeyDisplay
  return cryptos[name].keyPairFromPrivateKey(privateKey)
}

export const keyPairFromMnemonic = (name: CryptoName, mnemonicDisplay: Mnemonic | MnemonicDisplay, mnemonicPassphrase?: MnemonicPassphrase): KeyPairDisplay => {
  const mnemonic = isMnemonicDisplay(mnemonicDisplay) ? fromMnemonicDisplay(mnemonicDisplay) : mnemonicDisplay
  return cryptos[name].keyPairFromMnemonic(mnemonic, mnemonicPassphrase)
}

export const derivePublicKeyFromXPub = (name: CryptoName, xpub: XPub, index: number): PublicKey => {
  return cryptos[name].derivePublicKeyFromXPub(xpub, index)
}
