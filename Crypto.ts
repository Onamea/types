import type { KeyPair, PrivateKey, PrivateKeyDisplay, PublicKey, PublicKeyDisplay, Signature, SignatureDisplay } from "./lib/crypto/Cryptos.ts"
import { 
  isPublicKey as isPublicKeyForCrypto, 
  displayPublicKey as displayPublicKeyForCrypto, 
  isPublicKeyDisplay as isPublicKeyDisplayForCrypto,
  isPrivateKey as isPrivateKeyForCrypto,
  displayPrivateKey as displayPrivateKeyForCrypto,
  isPrivateKeyDisplay as isPrivateKeyDisplayForCrypto,
  isSignature as isSignatureForCrypto,
  displaySignature as displaySignatureForCrypto,
  isSignatureDisplay as isSignatureDisplayForCrypto,
  keyPairFromPrivateKey
} from "./lib/crypto/Cryptos.ts"
import { type CryptoName, cryptoNames, isCryptoName } from "./lib/crypto/CryptoNames.ts"
import { publicKeyToPrimaryKey, readCryptoNameFromPrimaryKey } from "./PrimaryKey.ts"
import { type NameKey, isNameKey, parseNameKey, toNameKey } from "./NameKey.ts"
import { type FingerprintedName, fingerprintedNameBelongsToPrimaryKey, splitFingerprintedName } from "./Name.ts"

export type * from "./lib/crypto/Cryptos.ts"
export { 
  isPrimaryKeyForCrypto, 
  appendCryptoIndexToPrimaryChars, 
  publicKeyToPrimaryKey, 
  primaryKeyToPublicKeyForCrypto, 
  splitPrimaryKeyAndCryptoIndex,
  sign,
  verify,
  generateKeyPair,
  keyPairFromPrivateKey,
  derivePublicKeyFromXPub
} from "./lib/crypto/Cryptos.ts"
export * from "./lib/crypto/CryptoNames.ts"
export * from "./lib/crypto/XPub.ts"
export * from "./lib/crypto/Mnemonic.ts"

export const isPublicKey = (first: CryptoName | unknown, value?: unknown): value is PublicKey => {
  if (isCryptoName(first) && value !== undefined) {
    return isPublicKeyForCrypto(first, value)
  }
  for (const cryptoName of cryptoNames) {
    if (isPublicKeyForCrypto(cryptoName, first)) {
      return true
    }
  }
  return false
}

export const displayPublicKey = (first: CryptoName | PublicKey, publicKey?: PublicKey): PublicKeyDisplay => {
  if (isCryptoName(first) && publicKey !== undefined) {
    return displayPublicKeyForCrypto(first, publicKey)
  }
  for (const cryptoName of cryptoNames) {
    if (isPublicKeyForCrypto(cryptoName, first)) {
      return displayPublicKeyForCrypto(cryptoName, first)
    }
  }
  throw new Error("Invalid PublicKey")
}

export const isPublicKeyDisplay = (first: CryptoName | unknown, value?: unknown): value is PublicKeyDisplay => {
  if (isCryptoName(first) && value !== undefined) {
    return isPublicKeyDisplayForCrypto(first, value)
  }
  for (const cryptoName of cryptoNames) {
    if (isPublicKeyDisplayForCrypto(cryptoName, first)) {
      return true
    }
  }
  return false
}

export const isPrivateKey = (first: CryptoName | unknown, value?: unknown): value is PrivateKey => {
  if (isCryptoName(first) && value !== undefined) {
    return isPrivateKeyForCrypto(first, value)
  }
  for (const cryptoName of cryptoNames) {
    if (isPrivateKeyForCrypto(cryptoName, first)) {
      return true
    }
  }
  return false
}

export const displayPrivateKey = (first: CryptoName | PrivateKey, privateKey?: PrivateKey): PrivateKeyDisplay => {
  if (isCryptoName(first) && privateKey !== undefined) {
    return displayPrivateKeyForCrypto(first, privateKey)
  }
  for (const cryptoName of cryptoNames) {
    if (isPrivateKeyForCrypto(cryptoName, first)) {
      return displayPrivateKeyForCrypto(cryptoName, first)
    }
  }
  throw new Error("Invalid PrivateKey")
}

export const isPrivateKeyDisplay = (first: CryptoName | unknown, value?: unknown): value is PrivateKeyDisplay => {
  if (isCryptoName(first) && value !== undefined) {
    return isPrivateKeyDisplayForCrypto(first, value)
  }
  for (const cryptoName of cryptoNames) {
    if (isPrivateKeyDisplayForCrypto(cryptoName, first)) {
      return true
    }
  }
  return false
}

export const isSignature = (first: CryptoName | unknown, value?: unknown): value is Signature => {
  if (isCryptoName(first) && value !== undefined) {
    return isSignatureForCrypto(first, value)
  }
  for (const cryptoName of cryptoNames) {
    if (isSignatureForCrypto(cryptoName, first)) {
      return true
    }
  }
  return false
}

export const displaySignature = (first: CryptoName | Signature, signature?: Signature): SignatureDisplay => {
  if (isCryptoName(first) && signature !== undefined) {
    return displayPrivateKeyForCrypto(first, signature)
  }
  for (const cryptoName of cryptoNames) {
    if (isSignatureForCrypto(cryptoName, first)) {
      return displaySignatureForCrypto(cryptoName, first)
    }
  }
  throw new Error("Invalid Signature")
}

export const isSignatureDisplay = (first: CryptoName | unknown, value?: unknown): value is SignatureDisplay => {
  if (isCryptoName(first) && value !== undefined) {
    return isSignatureDisplayForCrypto(first, value)
  }
  for (const cryptoName of cryptoNames) {
    if (isSignatureDisplayForCrypto(cryptoName, first)) {
      return true
    }
  }
  return false
}

export const identify = async (id: NameKey | FingerprintedName, privateKey: PrivateKey): Promise<[NameKey, KeyPair]> => {
  if (isNameKey(id)) {
    const [primaryKey] = parseNameKey(id)
    const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
    const keyPair = keyPairFromPrivateKey(cryptoName, privateKey)
    const keyPairPrimaryKey = publicKeyToPrimaryKey(cryptoName, keyPair.publicKey)
    if (keyPairPrimaryKey !== primaryKey) {
      throw new Error(`PrivateKey does not match NameKey: ${ id }`)
    }
    return [id, keyPair] as const
  } else {
    for (const cryptoName of cryptoNames) {
      try {
        const keyPair = keyPairFromPrivateKey(cryptoName, privateKey)
        const primaryKey = publicKeyToPrimaryKey(cryptoName, keyPair.publicKey)
        if (await fingerprintedNameBelongsToPrimaryKey(id, primaryKey)) {
          const [name] = splitFingerprintedName(id)
          const nameKey = toNameKey(name, primaryKey)
          return [nameKey, keyPair] as const
        }
      } catch { continue }
    }
    throw new Error("Private key does not match supplied fingerprinted name")
  }
}
