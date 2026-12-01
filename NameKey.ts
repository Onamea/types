import { type Name, isName, toPrimaryName } from "./Name.ts"
import { type PrimaryKey, isPrimaryKey, primaryKeyToPublicKey } from "./PrimaryKey.ts"
import { type PublicKeyDisplay, type CryptoName, type PublicKey, isPublicKeyDisplay, fromPublicKeyDisplay, publicKeyToPrimaryKey } from "./Crypto.ts"
import { type Fingerprint, type FingerprintDisplay, fingerprintStartsWith, fromFingerprintDisplay, isFingerprint, isFingerprintDisplay, toFingerprint, toFingerprintDisplay } from "./Fingerprint.ts"
import { getLastSecondaryCharIndex } from "./lib/characters.ts"
import isString from "./lib/utils/isString.ts"

const delimiter = "@"
type Delimiter = typeof delimiter
export type NameKey = `${ Name }${ Delimiter }${ string }`
type DelimiterFreeNameKey = `${ Name }${ string }`

export const parseNameKey = (nameKey: DelimiterFreeNameKey | NameKey): [PrimaryKey, Name, NameKey] => {
  let name: string | undefined = undefined 
  let rest: string | undefined = undefined
  const containsDelimiter = nameKey.includes(delimiter)
  if (containsDelimiter) {
    const parts = nameKey.split(delimiter)
    if (parts.length !== 2) {
      throw new Error(`Invalid NameKey: ${ nameKey }`)
    }
    [name, rest] = parts
  } else {
    const index = getLastSecondaryCharIndex(nameKey)
    if (index > -1) {
      [name, rest] = [nameKey.slice(0, index + 1), nameKey.slice(index + 1)]
    }
  }
  if (name === undefined || rest === undefined) {
    throw new Error(`Invalid NameKey: ${ nameKey }`)
  }
  if (isName(name) === false) {
    throw new Error(`Invalid Name in NameKey: ${ nameKey }`)
  }
  const primaryName = toPrimaryName(name)
  const primaryKey = `${ primaryName }${ rest }`
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error(`${ primaryKey }: Invalid PrimaryKey in NameKey: ${ nameKey }`)
  }
  return [primaryKey, name, toNameKey(name, primaryKey)]
}

export const toNameKey = (name: Name, primaryKey: PrimaryKey): NameKey => {
  if (toPrimaryName(name) !== primaryKey.slice(0, name.length)) {
    throw new Error(`Name: ${ name } does not belong to PrimaryKey: ${ primaryKey }`)
  }
  return `${ name }${ delimiter }${ primaryKey.slice(name.length) }` as NameKey
}

export const isNameKey = (value: unknown): value is NameKey => {
  if (isString(value) === false) return false
  try {
    return parseNameKey(value as NameKey)[2] === value
  } catch {
    return false
  } 
}

export const toCanonical = (nameKey: DelimiterFreeNameKey | NameKey): NameKey => {
  const [primaryKey, name] = parseNameKey(nameKey)
  return toNameKey(name, primaryKey)
}

export const publicKeyToNameKey = (name: Name, cryptoName: CryptoName, publicKeyDisplay: PublicKey | PublicKeyDisplay): NameKey => {
  const publicKey = isPublicKeyDisplay(publicKeyDisplay) ? fromPublicKeyDisplay(publicKeyDisplay) : publicKeyDisplay 
  const primaryKey = publicKeyToPrimaryKey(cryptoName, publicKey)
  return toNameKey(name, primaryKey)
}

export const nameKeyToPrimaryKey = (nameKey: NameKey): PrimaryKey => {
  const [primaryKey] = parseNameKey(nameKey)
  return primaryKey
}

export const nameKeyToPublicKey = (nameKey: NameKey): [CryptoName, PublicKey, PublicKeyDisplay] => {
  const primaryKey = nameKeyToPrimaryKey(nameKey)
  return primaryKeyToPublicKey(primaryKey)
}

export const nameKeyToFingerprint = async (nameKey: NameKey): Promise<Fingerprint> => {
  return await toFingerprint(nameKey)
}

export const nameKeyToFingerprintDisplay = async (nameKey: NameKey): Promise<FingerprintDisplay> => {
  return await toFingerprintDisplay(nameKey)
}

export const fingerprintBelongsToNameKey = async (nameKey: NameKey, fingerprint: Fingerprint): Promise<boolean> => {
  if (isFingerprint(fingerprint) === false) {
    throw new Error("Invalid Fingerprint")
  }
  const nameKeyFingerprint = await nameKeyToFingerprint(nameKey)
  return fingerprintStartsWith(nameKeyFingerprint, fingerprint)
}

export const fingerprintDisplayBelongsToNameKey = async (nameKey: NameKey, fingerprintDisplay: FingerprintDisplay): Promise<boolean> => {
  if (isFingerprintDisplay(fingerprintDisplay) === false) {
    throw new Error("Invalid FingerprintDisplay")
  }
  const fingerprint = fromFingerprintDisplay(fingerprintDisplay)
  return await fingerprintBelongsToNameKey(nameKey, fingerprint)
}
