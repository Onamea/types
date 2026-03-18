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
import { type CryptoName, cryptoNames } from "./lib/crypto/CryptoNames.ts"
import type { KeyPairDisplay, PrivateKey, PrivateKeyDisplay, PublicKey, PublicKeyDisplay } from "./lib/crypto/KeyPair.ts"
import { displayKeyPair } from "./lib/crypto/KeyPair.ts"
import { publicKeyToPrimaryKey, readCryptoNameFromPrimaryKey } from "./PrimaryKey.ts"
import { type NameKey, isNameKey, parseNameKey, toNameKey } from "./NameKey.ts"
import { type FingerprintedName, fingerprintedNameBelongsToPrimaryKey, isFingerprintedName, isName, parseFingerprintedName } from "./Name.ts"
import type { Identifier } from "./lib/operations/Identity.ts"
import { isPathStringified, parseAmbiguousPath, type PathStringified } from "./lib/operations/Path.ts"
import { type MnemonicDisplay, type MnemonicPassphrase, fromMnemonicDisplay, isMnemonicDisplay } from "./lib/crypto/Mnemonic.ts"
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

export const identify = async (id: NameKey | PathStringified | FingerprintedName, privateKeyOrMnemonic: PrivateKeyDisplay | MnemonicDisplay, mnemonicPassphrase?: MnemonicPassphrase): Promise<[Identifier, KeyPairDisplay]> => {

  const getKeyPair = (cryptoName: CryptoName) => {
    return isMnemonicDisplay(privateKeyOrMnemonic) ? 
      keyPairFromMnemonic(cryptoName, fromMnemonicDisplay(privateKeyOrMnemonic), mnemonicPassphrase) : 
      keyPairFromPrivateKey(cryptoName, fromHex(privateKeyOrMnemonic))
  }

  const tryFindingIdentity = async (id: FingerprintedName): Promise<[Identifier, KeyPairDisplay]> => {
    const results: [Identifier, KeyPairDisplay][] = []
    for (const cryptoName of cryptoNames) {
      try {
        const keyPair = getKeyPair(cryptoName)
        const primaryKey = publicKeyToPrimaryKey(cryptoName, keyPair.publicKey)
        if (await fingerprintedNameBelongsToPrimaryKey(id, primaryKey)) {
          const name = isName(id) ? id : parseFingerprintedName(id)[0]
          const nameKey = toNameKey(name, primaryKey)
          results.push([nameKey, displayKeyPair(keyPair)])
        }
      } catch { continue }
    }
    if (results.length === 0) {
      throw new Error(`Private key or Mnemonic does not match supplied id: ${ id }`)
    } else if (results.length > 1) {
      throw new Error(`Supplied id: ${ id } is ambiguous and matches multiple identities (on different CryptoNames). Use a longer Fingerprint.`)
    } else {
      return results[0]!
    }
  }

  if (isNameKey(id)) {
    const [primaryKey] = parseNameKey(id)
    const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)
    const keyPair = getKeyPair(cryptoName)
    const keyPairPrimaryKey = publicKeyToPrimaryKey(cryptoName, keyPair.publicKey)
    if (keyPairPrimaryKey !== primaryKey) {
      throw new Error(`PrivateKey does not match NameKey: ${ id }`)
    }
    return [id, displayKeyPair(keyPair)] as const
  } else if (isFingerprintedName(id)) {
    return await tryFindingIdentity(id)
  } else if (isPathStringified(id)) {
    const path = parseAmbiguousPath(id)
    if (path.elements[0]?.type === "IDENTITY") {
      if (path.elements[1]?.type === "SUBKEY") {
        const [, keyPair] = await tryFindingIdentity(path.elements[1].id as FingerprintedName)
        return [path.elements[0].id, keyPair] as const
      } else {
        return await tryFindingIdentity(path.elements[0].id as FingerprintedName)
      }
    } else {
      throw new Error(`Invalid PathStringified: ${ id }`)
    }
  } else {
    throw new Error(`Invalid id parameter: ${ id } (must be a NameKey, FingerprintedName or PathStringified)`)
  }
}
