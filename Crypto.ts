import type { KeyPairDisplay, PrivateKey, PrivateKeyDisplay, PublicKey, PublicKeyDisplay } from "./lib/crypto/KeyPair.ts"
import type { Signature, SignatureDisplay } from "./lib/crypto/Cryptos.ts"
import { 
  isPublicKeyByCryptoName, 
  displayPublicKeyByCryptoName, 
  isPublicKeyDisplayByCryptoName,
  isPrivateKeyByCryptoName,
  displayPrivateKeyByCryptoName,
  isPrivateKeyDisplayByCryptoName,
  isSignatureByCryptoName,
  displaySignatureByCryptoName,
  isSignatureDisplayByCryptoName,
  keyPairFromPrivateKey,
  keyPairFromMnemonic
} from "./lib/crypto/Cryptos.ts"
import { cryptoNames } from "./lib/crypto/CryptoNames.ts"
import { displayKeyPair } from "./lib/crypto/KeyPair.ts"
import { publicKeyToPrimaryKey, readCryptoNameFromPrimaryKey } from "./PrimaryKey.ts"
import { type NameKey, isNameKey, parseNameKey, toNameKey } from "./NameKey.ts"
import { type FingerprintedName, type Name, fingerprintedNameBelongsToPrimaryKey, isName, splitFingerprintedName } from "./Name.ts"
import { type MnemonicDisplay, fromMnemonicDisplay, isMnemonicDisplay } from "./lib/crypto/Mnemonic.ts"
import { fromHex } from "./lib/Hex.ts"

export * from "./lib/crypto/KeyPair.ts"
export * from "./lib/crypto/Cryptos.ts"
export * from "./lib/crypto/CryptoNames.ts"
export * from "./lib/crypto/XPub.ts"
export * from "./lib/crypto/Mnemonic.ts"

export const isPublicKey = (value: unknown): value is PublicKey => {
  for (const cryptoName of cryptoNames) {
    if (isPublicKeyByCryptoName(cryptoName, value)) {
      return true
    }
  }
  return false
}

export const displayPublicKey = (publicKey: PublicKey): PublicKeyDisplay => {
  for (const cryptoName of cryptoNames) {
    if (isPublicKeyByCryptoName(cryptoName, publicKey)) {
      return displayPublicKeyByCryptoName(cryptoName, publicKey)
    }
  }
  throw new Error("Invalid PublicKey")
}

export const isPublicKeyDisplay = (value: unknown): value is PublicKeyDisplay => {
  for (const cryptoName of cryptoNames) {
    if (isPublicKeyDisplayByCryptoName(cryptoName, value)) {
      return true
    }
  }
  return false
}

export const isPrivateKey = (value: unknown): value is PrivateKey => {
  for (const cryptoName of cryptoNames) {
    if (isPrivateKeyByCryptoName(cryptoName, value)) {
      return true
    }
  }
  return false
}

export const displayPrivateKey = (privateKey: PrivateKey): PrivateKeyDisplay => {
  for (const cryptoName of cryptoNames) {
    if (isPrivateKeyByCryptoName(cryptoName, privateKey)) {
      return displayPrivateKeyByCryptoName(cryptoName, privateKey)
    }
  }
  throw new Error("Invalid PrivateKey")
}

export const isPrivateKeyDisplay = (value: unknown): value is PrivateKeyDisplay => {
  for (const cryptoName of cryptoNames) {
    if (isPrivateKeyDisplayByCryptoName(cryptoName, value)) {
      return true
    }
  }
  return false
}

export const isSignature = (value: unknown): value is Signature => {
  for (const cryptoName of cryptoNames) {
    if (isSignatureByCryptoName(cryptoName, value)) {
      return true
    }
  }
  return false
}

export const displaySignature = (signature: Signature): SignatureDisplay => {
  for (const cryptoName of cryptoNames) {
    if (isSignatureByCryptoName(cryptoName, signature)) {
      return displaySignatureByCryptoName(cryptoName, signature)
    }
  }
  throw new Error("Invalid Signature")
}

export const isSignatureDisplay = (value: unknown): value is SignatureDisplay => {
  for (const cryptoName of cryptoNames) {
    if (isSignatureDisplayByCryptoName(cryptoName, value)) {
      return true
    }
  }
  return false
}

export const identify = async (id: NameKey | Name | FingerprintedName, privateKeyOrMnemonic: PrivateKeyDisplay | MnemonicDisplay): Promise<[NameKey, KeyPairDisplay]> => {


  if (isNameKey(id)) {
    const [primaryKey] = parseNameKey(id)
    const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
    const keyPair = isMnemonicDisplay(privateKeyOrMnemonic) ? 
      keyPairFromMnemonic(cryptoName, fromMnemonicDisplay(privateKeyOrMnemonic)) : 
      keyPairFromPrivateKey(cryptoName, fromHex(privateKeyOrMnemonic))
    const keyPairPrimaryKey = publicKeyToPrimaryKey(cryptoName, keyPair.publicKey)
    if (keyPairPrimaryKey !== primaryKey) {
      throw new Error(`PrivateKey does not match NameKey: ${ id }`)
    }
    return [id, displayKeyPair(keyPair)] as const
  } else {
    for (const cryptoName of cryptoNames) {
      try {
        const keyPair = isMnemonicDisplay(privateKeyOrMnemonic) ? 
          keyPairFromMnemonic(cryptoName, fromMnemonicDisplay(privateKeyOrMnemonic)) : 
          keyPairFromPrivateKey(cryptoName, fromHex(privateKeyOrMnemonic))
        const primaryKey = publicKeyToPrimaryKey(cryptoName, keyPair.publicKey)
        if (await fingerprintedNameBelongsToPrimaryKey(id, primaryKey)) {
          const name = isName(id) ? id : splitFingerprintedName(id)[0]
          const nameKey = toNameKey(name, primaryKey)
          return [nameKey, displayKeyPair(keyPair)] as const
        }
      } catch { continue }
    }
    throw new Error("Private key does not match supplied fingerprinted name")
  }
}
