import { type Name, type FingerprintedName, isName, toPrimaryName, primaryKeyToFingerprintedName } from "./Name.ts"
import { type PrimaryKey, isPrimaryKey, primaryKeyToFingerprint } from "./PrimaryKey.ts"
import type { Fingerprint } from "./Fingerprint.ts"
import { getLastSecondaryCharIndex } from "./lib/characters.ts"
import isString from "./lib/utils/isString.ts"

const delimiter = "@"
type Delimiter = typeof delimiter
export type NameKey = `${ Name }${ Delimiter }${ string }`

export const parseNameKey = (nameKey: NameKey): [PrimaryKey, Name, NameKey] => {
  let name: string | undefined = undefined 
  let rest: string | undefined = undefined
  const containsDelimiter = nameKey.includes(delimiter)
  if (containsDelimiter) {
    [name, rest] = nameKey.split(delimiter)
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
    parseNameKey(value as NameKey)
    return true
  } catch {
    return false
  } 
}

export const nameKeyToPrimaryKey = (nameKey: NameKey): PrimaryKey => {
  const [primaryKey] = parseNameKey(nameKey)
  return primaryKey
}

export const nameKeyToFingerprint = async (nameKey: NameKey): Promise<Fingerprint> => {
  const [primaryKey] = parseNameKey(nameKey)
  return await primaryKeyToFingerprint(primaryKey)
}

export const nameKeyToFingerprintedName = async (nameKey: NameKey): Promise<FingerprintedName> => {
  const [primaryKey, name] = parseNameKey(nameKey)
  const [fingerprintedName] = await primaryKeyToFingerprintedName(primaryKey, name)
  return fingerprintedName
}
