import isString from "./utils/isString.ts"
import type { Flavor } from "./utils/Flavor.ts"

export type HexString = Flavor<string, "HexString">

const HEX_REGEX_STRING = "^[0-9a-f]*$"
const HEX_REGEX = new RegExp(HEX_REGEX_STRING)
const HEX_REGEX_CASE_INSENSITIVE = new RegExp(HEX_REGEX_STRING, "i")

export const isHexString = (value: unknown): value is HexString => {
  return isString(value) && value.length % 2 === 0 && HEX_REGEX.test(value)
}

export const toHex = (arr: Uint8Array) : HexString => {
  return Array.from(arr)
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("")
}

export const fromHex = (hex: HexString) : Uint8Array => {
  if (isHexString(hex) === false) {
    throw new Error(`Invalid HexString: ${ hex }`)
  }
  // padStart ensures even length
  const s = hex.length % 2 === 0 ? hex : "0" + hex
  const bytes = []
  for (let i = 0; i < s.length; i += 2) {
    bytes.push(parseInt(s.slice(i, i + 2), 16))
  }
  return new Uint8Array(bytes)
}

export const toLowerCaseHex = (hex: string): HexString => {
  if (HEX_REGEX_CASE_INSENSITIVE.test(hex) === false) {
    throw new Error(`Invalid case insensitive HexString: ${ hex }`)
  }
  return hex.toLowerCase() as HexString
}
