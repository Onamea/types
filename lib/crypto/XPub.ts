import isString from "../utils/isString.ts"

export type XPub = string 

export const isXPub = (value: unknown): value is XPub => {
  return isString(value) && value.startsWith("xpub") && value.length === 111
}