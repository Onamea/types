import isString from "./lib/utils/isString.ts";
import { type Name, isName, toPrimaryName } from "./Name.ts"
import { type PrimaryKey, isPrimaryKey } from "./PrimaryKey.ts"

const delimiter = "|"
type Delimiter = typeof delimiter
export type NameKey = `${ Name }${ Delimiter }${ string }`

export const parseNameKey = (nameKey: string): [PrimaryKey, Name, NameKey] => {
  const [name, rest] = nameKey.split(delimiter)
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
  return [primaryKey, name, nameKey as NameKey]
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