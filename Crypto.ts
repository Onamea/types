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
} from "./lib/crypto/Cryptos.ts"
import { cryptoNames, isCryptoName } from "./lib/crypto/CryptoNames.ts"
import type { KeyPair, KeyPairDisplay, PrivateKey, PrivateKeyDisplay, PublicKey, PublicKeyDisplay } from "./lib/crypto/KeyPair.ts"
import isObject from "./lib/utils/isObject.ts";
import { isMnemonic, isMnemonicDisplay, isMnemonicDisplayWithPassphrase, isMnemonicPassphrase } from "./lib/crypto/Mnemonic.ts";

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

export const isKeyPair = (value: unknown): value is KeyPair => {
  return isObject(value) &&
    isCryptoName(value.cryptoName) &&
    isPublicKey(value.publicKey) &&
    isPrivateKey(value.privateKey) &&
    (value.mnemonic === undefined || isMnemonic(value.mnemonic)) &&
    (value.mnemonicPassphrase === undefined || isMnemonicPassphrase(value.mnemonicPassphrase))
}

export const isKeyPairDisplay = (value: unknown): value is KeyPairDisplay => {
  return isObject(value) && 
    isPublicKeyDisplay(value.publicKeyDisplay) &&
    isPrivateKeyDisplay(value.privateKeyDisplay) &&
    (value.mnemonicDisplay === undefined || isMnemonicDisplay(value.mnemonicDisplay)) &&
    (value.mnemonicDisplayWithPassphrase === undefined || isMnemonicDisplayWithPassphrase(value.mnemonicDisplayWithPassphrase)) &&
    isKeyPair(value)
}
