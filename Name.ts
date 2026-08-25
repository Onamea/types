import type { 
  PrimaryKey, 
  PrimaryChars, 
} from "./PrimaryKey.ts"
import { 
  type Fingerprint, 
  type FingerprintDisplay, 
  fingerprintStartsWith, 
  getFingerprintLength, 
  normalizeFingerprintDisplay, 
  fromFingerprintDisplay, 
  sliceFingerprintDisplay,
  toFingerprintDisplay
} from "./Fingerprint.ts"
import { nameRegex, nameStartRegex } from "./lib/characters.ts"
import { nameToPrimaryChars } from "./lib/codec.ts"
import isString from "./lib/utils/isString.ts"
import { type NameKey, nameKeyToFingerprint, parseNameKey, toNameKey } from "./NameKey.ts";

export type Name = string
export type PrimaryName = PrimaryChars
export type FingerprintedName = `${ Name }${ FingerprintDisplay }`
export type NameOrFingerprintedName = Name | FingerprintedName
type AnalyzedName = {
  name: Name
  fingerprintedName: FingerprintedName, 
  nameLength: number
  fingerprintDisplay: FingerprintDisplay
  fingerprintDisplayNormalized: FingerprintDisplay
  fingerprint: Fingerprint
  fingerprintLength: number
  totalLength: number
}

const MIN_NAME_LENGTH = 4
const MIN_FINGERPRINTED_NAME_LENGTH = 10
const MIN_FINGERPRINT_LENGTH = 3

export const isName = (value: unknown): value is Name => {
  return isString(value) && value.length > 0 && nameRegex.test(value)
}

export const toPrimaryName = (name: Name) : PrimaryName => {
  if (isName(name) === false) {
    throw new Error("Invalid Name")
  }
  return nameToPrimaryChars(name)
}

export const createFingerprintedName = (name: Name, fingerprintDisplay: FingerprintDisplay, fingerprintLength?: number): FingerprintedName => {
  const l = MIN_FINGERPRINTED_NAME_LENGTH - name.length
  const length = fingerprintLength ?? ((l >= MIN_FINGERPRINT_LENGTH) ? l : MIN_FINGERPRINT_LENGTH)
  const fingerprintSuffix = sliceFingerprintDisplay(fingerprintDisplay, length)
  return `${ name }${ fingerprintSuffix }`
}

export const parseFingerprintedName = (fingerprintedName: FingerprintedName): [Name, FingerprintDisplay, Fingerprint] => {
  const match = fingerprintedName.match(nameStartRegex)
  if (match === null) {
    throw new Error("Invalid FingerprintedName")
  }
  const name = match[0]
  if (isName(name) === false) {
    throw new Error("Invalid FingerprintedName")
  }
  const fingerprintDisplay = fingerprintedName.slice(name.length)
  if (fingerprintDisplay.length === 0) {
    throw new Error("Invalid FingerprintedName")
  }
  const fingerprint = fromFingerprintDisplay(fingerprintDisplay)
  return [name, fingerprintDisplay, fingerprint]
}

export const isFingerprintedName = (value: unknown): value is FingerprintedName => {
  if (isString(value) === false) return false
  try {
    parseFingerprintedName(value as FingerprintedName)
    return true
  } catch { 
    return false
  }
}

export const parseName = (name: Name | FingerprintedName): [Name, FingerprintDisplay | undefined, Fingerprint | undefined] => {
  if (isName(name)) {
    return [name, undefined, undefined]
  } else if (isFingerprintedName(name)) {
    return parseFingerprintedName(name)
  }
  throw new Error("Invalid Name or FingerprintedName")
}

export const isAcceptedName = (n: Name | FingerprintedName, l = MIN_NAME_LENGTH): boolean => {
  const name = isFingerprintedName(n) ? parseFingerprintedName(n)[0] : n
  return name.length >= l
}

export const isNameOrFingerprintedName = (value: unknown): value is Name | FingerprintedName => {
  return isName(value) || isFingerprintedName(value)
}

export const analyzeFingerprintedName = (fingerprintedName: FingerprintedName): AnalyzedName => {
  const [name, fingerprintDisplay, fingerprint] = parseFingerprintedName(fingerprintedName)
  const nameLength = name.length
  const fingerprintDisplayNormalized = normalizeFingerprintDisplay(fingerprintDisplay)
  const fingerprintLength = getFingerprintLength(fingerprint)
  const totalLength = nameLength + fingerprintLength
  return { fingerprintedName, name, nameLength, fingerprintDisplay, fingerprintDisplayNormalized, fingerprint, fingerprintLength, totalLength }
} 

export const nameBelongsToPrimaryKey = (name: Name, primaryKey: PrimaryKey): boolean => {
  return primaryKey.startsWith(nameToPrimaryChars(name))
}

export const fingerprintedNameBelongsToPrimaryKey = async (name: Name | FingerprintedName, primaryKey: PrimaryKey): Promise<boolean> => {
  const n = isFingerprintedName(name) ? parseFingerprintedName(name)[0] : name
  const nameKey = toNameKey(n, primaryKey)
  return await fingerprintedNameBelongsToNameKey(name, nameKey)
}

export const fingerprintedNameBelongsToNameKey = async (name: Name | FingerprintedName, nameKey: NameKey): Promise<boolean> => {
  const [, n] = parseNameKey(nameKey)
  if (isFingerprintedName(name)) {
    const [n1,, f] = parseFingerprintedName(name)
    const fingerprint = await nameKeyToFingerprint(nameKey)
    return n === n1 && fingerprintStartsWith(fingerprint, f)
  } else {
    return n === name
  }
}

export const nameKeyToFingerprintedName = async (nameKey: NameKey): Promise<FingerprintedName> => {
  const [, name] = parseNameKey(nameKey)
  const fingerprintDisplay = await toFingerprintDisplay(nameKey)
  return createFingerprintedName(name, fingerprintDisplay)
}
