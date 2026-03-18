import type { Base32 } from "./Base32.ts"
import characters from "./characters.json" with { type: "json" }
import isString from "./utils/isString.ts"
import type { Flavor } from "./utils/Flavor.ts"

const createCharsString = (key: keyof typeof characters[0]): string => {
  return characters.map(c => c[key]).join("")
}

const primaryChars = createCharsString("primary")
const secondaryChars = createCharsString("secondary")
const fingerprintChars = characters.map(c => c.fingerprint.map(entry => entry.character))

export const primaryCharsRegex = new RegExp(`^[${ primaryChars }]+$`)
export const nameRegex = new RegExp(`^[${ primaryChars }${ secondaryChars }]+$`)
export const nameStartRegex = new RegExp(`^[${ primaryChars }${ secondaryChars }]+`)
export const primaryAlphabet = primaryChars

export type PrimaryChars = Flavor<string, "PrimaryChars">

export const isPrimaryChars = (value: unknown): value is PrimaryChars => {
  return isString(value) && primaryCharsRegex.test(value)
}

export const getLastSecondaryCharIndex = (str: string): number => {
  for (let i = str.length - 1; i >= 0; i--) {
    if (secondaryChars.includes(str[i]!)) {
      return i
    }
  }
  return -1
}

export const getFingerprintIndex = (char: string): Base32 => {
  const index = fingerprintChars.findIndex(chars => chars.includes(char))
  if (index === -1) {
    throw new Error("Invalid fingerprint character")
  }
  return index
}

export const getFingerprintChar = (index: Base32): string => {
  const char = fingerprintChars[index]?.[0]
  if (char === undefined) {
    throw new Error("Invalid fingerprint index")
  }
  return char
}
