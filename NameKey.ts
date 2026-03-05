import { type Name, isName, toPrimaryName } from "./Name.ts"
import { type PrimaryKey, isPrimaryKey, primaryKeyToFingerprint } from "./PrimaryKey.ts"
import type { Fingerprint } from "./Fingerprint.ts"
import { getLastSecondaryCharIndex } from "./lib/characters.ts"
import isString from "./lib/utils/isString.ts"

const delimiter = "@"
type Delimiter = typeof delimiter
export type NameKey = `${ Name }${ Delimiter }${ string }`

export const parseNameKey = (str: string): [PrimaryKey, Name, NameKey] => {
  let name: string | undefined = undefined 
  let rest: string | undefined = undefined
  const containsDelimiter = str.includes(delimiter)
  if (containsDelimiter) {
    [name, rest] = str.split(delimiter)
  } else {
    const index = getLastSecondaryCharIndex(str)
    if (index > -1) {
      [name, rest] = [str.slice(0, index + 1), str.slice(index + 1)]
    }
  }
  if (name === undefined || rest === undefined) {
    throw new Error(`Invalid NameKey: ${ str }`)
  }
  if (isName(name) === false) {
    throw new Error(`Invalid Name in NameKey: ${ str }`)
  }
  const primaryName = toPrimaryName(name)
  const primaryKey = `${ primaryName }${ rest }`
  if (isPrimaryKey(primaryKey) === false) {
    throw new Error(`${ primaryKey }: Invalid PrimaryKey in NameKey: ${ str }`)
  }
  const nameKey = toNameKey(name, primaryKey)
  return [primaryKey, name, nameKey]
}

export const toNameKey = (name: Name, primaryKey: PrimaryKey): NameKey => {
  if (toPrimaryName(name) !== primaryKey.slice(0, name.length)) {
    throw new Error(`Name: ${ name } does not belong to PrimaryKey: ${ primaryKey }`)
  }
  return `${ name }${ delimiter }${ primaryKey.slice(name.length) }`
}

export const isNameKey = (value: unknown): value is NameKey => {
  if (isString(value) === false) return false
  try {
    parseNameKey(value)
    return true
  } catch {
    return false
  } 
}

export const nameKeyToFingerprint = async (nameKey: NameKey): Promise<Fingerprint> => {
  const [primaryKey] = parseNameKey(nameKey)
  return await primaryKeyToFingerprint(primaryKey)
}