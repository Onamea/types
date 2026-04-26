import type { Bytes, ECDSASignOpts, ECDSAVerifyOpts } from "@noble/secp256k1"
import { mnemonicToSeedSync } from "@scure/bip39"
import { HDKey } from "@scure/bip32"
import type { CryptoIndex, CryptoName } from "./CryptoNames.ts"
import { parseCryptoIndex } from "./CryptoNames.ts"
import type { PrimaryKey } from "../../PrimaryKey.ts"
import { type PrimaryChars, isPrimaryChars } from "../characters.ts"
import { primaryCharsToUint8Array, publicKeyToPrimaryChars } from "../codec.ts"
import { isUint8ArrayOfLength } from "../utils/isUint8Array.ts"
import { type HexString, fromHex, isHexString, toHex } from "../Hex.ts"
import type { XPub } from "./XPub.ts"
import { type MnemonicLength, type Mnemonic, type MnemonicPassphrase, generateMnemonic, displayMnemonic, mnemonicToPrivateKey } from "./Mnemonic.ts"
import last from "../utils/last.ts"
import { type Hash, isHash } from "../Hash.ts"
import { type PublicKey, type PublicKeyDisplay, type PrivateKey, type PrivateKeyDisplay, type KeyPair, type KeyPairDisplay, displayKeyPair } from "./KeyPair.ts"
import type { Flavor } from "../utils/Flavor.ts"

export type Signature = Flavor<Uint8Array, "Signature">
export type SignatureDisplay = Flavor<HexString, "SignatureDisplay">

export const isPublicKey = (length: number) => (value: unknown): value is PublicKey => {
  return isUint8ArrayOfLength(value, length)
}

export const displayPublicKey = (publicKey: PublicKey): PublicKeyDisplay => {
  return toHex(publicKey) as PublicKeyDisplay
}

export const isPublicKeyDisplay = (length: number) => (value: unknown): value is PublicKeyDisplay => {
  return isHexString(value) && fromHex(value).length === length
}

export const isPrivateKey = (length: number) => (value: unknown): value is PrivateKey => {
  return isUint8ArrayOfLength(value, length)
}

export const displayPrivateKey = (privateKey: PrivateKey): PrivateKeyDisplay => {
  return toHex(privateKey) as PrivateKeyDisplay
}

export const isPrivateKeyDisplay = (length: number) => (value: unknown): value is PrivateKeyDisplay => {
  return isHexString(value) && fromHex(value).length === length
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

export const isSignature = (length: number) => (value: unknown): value is Signature => {
  return isUint8ArrayOfLength(value, length)
}

export const displaySignature = (length: number) => (signature: Signature): SignatureDisplay => {
  if (isSignature(length)(signature) === false) {
    throw new Error("Invalid Signature")
  }
  return toHex(signature) as SignatureDisplay
}

export const isSignatureDisplay = (length: number) => (value: unknown): value is SignatureDisplay => {
  return isHexString(value) && fromHex(value).length === length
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
  return await sign(fromHex(hash as HexString), privateKey)
}

type Verify = ((signature: Bytes, message: Bytes, publicKey: Bytes, opts?: ECDSAVerifyOpts) => boolean) | ((s: Bytes, m: Bytes, p: Bytes) => boolean)
export const verify = (signatureLength: number, publicKeyLength: number, verify: Verify) => (hash: Hash, signature: Signature, publicKey: PublicKey): boolean => {
  if (isHash(hash) === false) throw new Error("Invalid Hash")
  if (isSignature(signatureLength)(signature) === false) throw new Error("Invalid Signature")
  if (isPublicKey(publicKeyLength)(publicKey) === false) throw new Error("Invalid PublicKey")
  return verify(
    signature,
    fromHex(hash as HexString), 
    publicKey
  )
}

type GetPublicKey = (privKey: Bytes, isCompressed?: boolean) => Bytes
type KeyGen = () => { secretKey: PrivateKey, publicKey: PublicKey }
export const generateKeyPair = (cryptoName: CryptoName, getPublicKey: GetPublicKey, keygen: KeyGen) => (mnemonicLength?: MnemonicLength, mnemonicPassphrase?: MnemonicPassphrase): KeyPairDisplay => {
  if (mnemonicLength) {
    const mnemonic = generateMnemonic(mnemonicLength)
    const mnemonicDisplay = displayMnemonic(mnemonic)
    const seed = mnemonicToSeedSync(mnemonicDisplay, mnemonicPassphrase)
    const hdkey = HDKey.fromMasterSeed(seed)
    const { privateKey } = hdkey
    if (privateKey == null) throw new Error("Failed to derive private key")
    const publicKey = getPublicKey(privateKey)
    return displayKeyPair({ cryptoName, publicKey, privateKey, mnemonic })
  } else {
    const { secretKey: privateKey, publicKey } = keygen()
    return displayKeyPair({ cryptoName, publicKey, privateKey })
  } 
}

export const derivePublicKeyFromXPub = (cryptoName: CryptoName) => (xpub: XPub, index: number): PublicKey => {
  if (cryptoName === "Ed25519") throw new Error("derivePublicKeyFromXPub not implemented for Ed25519")
  // TODO: memoization of hdkey
  const hdkey = HDKey.fromExtendedKey(xpub)
  // TODO: derive deeper paths using HDKey.derive(path)
  const childKey = hdkey.deriveChild(index)
  if (childKey.publicKey === null) {
    throw new Error("Failed to derive child public key")
  }
  const publicKey = cryptoName === "Schnorr" ? childKey.publicKey.slice(1) : childKey.publicKey
  return publicKey
}

export const keyPairFromPrivateKey = (cryptoName: CryptoName, getPublicKey: GetPublicKey) => (privateKey: PrivateKey): KeyPairDisplay => {
  const publicKey = getPublicKey(privateKey)
  return displayKeyPair({ cryptoName, publicKey, privateKey })
}

export const keyPairFromMnemonic = (cryptoName: CryptoName, keyPairFromPrivateKey: (privateKey: PrivateKey) => KeyPair) => (mnemonic: Mnemonic, mnemonicPassphrase?: MnemonicPassphrase): KeyPairDisplay => {
  if (cryptoName === "Ed25519") throw new Error("keyPairFromMnemonic is not supported for Ed25519")
  const privateKey = mnemonicToPrivateKey(mnemonic, mnemonicPassphrase)
  const keyPair = keyPairFromPrivateKey(privateKey)
  return displayKeyPair({ ...keyPair, mnemonic, mnemonicPassphrase })
}
