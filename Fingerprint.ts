import { type Base32, type Base32Array, isBase32Array } from "./lib/Base32.ts"
import { getFingerprintChar, getFingerprintIndex } from "./lib/characters.ts"
import { fingerprintToHash, hashToFingerprint } from "./lib/codec.ts"
import digest from "./lib/utils/digest.ts"
import getUTF8StringLength from "./lib/utils/getUTF8StringLength.ts"
import splitGraphemeString from "./lib/utils/splitGraphemeString.ts"
import { isNonEmptyString } from "./lib/utils/isString.ts"
import stringToUint8Array from "./lib/utils/stringToUint8Array.ts"
import type { Flavor } from "./lib/utils/Flavor.ts"

export type Fingerprint = Base32Array
export type FingerprintDisplay = Flavor<string, "FingerprintDisplay">

export const fromFingerprintDisplay = (fingerprintDisplay: FingerprintDisplay): Fingerprint => {
  if (isFingerprintDisplay(fingerprintDisplay) === false) {
    throw new Error("Invalid FingerprintDisplay")
  }
  const characters = splitGraphemeString(fingerprintDisplay)
  return characters.map(char => getFingerprintIndex(char))
}

export const isFingerprint = (value: unknown): value is Fingerprint => {
  return isBase32Array(value) && value.length > 0
}

export const uint8ArrayToFingerprint = async (uint8Array: Uint8Array): Promise<Fingerprint> => {
  const hash = await digest(uint8Array)
  return hashToFingerprint(hash)
}

export const toFingerprint = async (str: string): Promise<Fingerprint> => {
  const uint8Array = stringToUint8Array(str) 
  return await uint8ArrayToFingerprint(uint8Array)
}

export const toFingerprintDisplay = async (str: string): Promise<FingerprintDisplay> => {
  const fingerprint = await toFingerprint(str)
  return displayFingerprint(fingerprint)
}

export const fingerprintToUint8Array = (fingerprint: Fingerprint): Uint8Array => {
  if (isFingerprint(fingerprint) === false) {
    throw new Error("Invalid Fingerprint")
  }
  return fingerprintToHash(fingerprint)
}

export const getFingerprintLength = (fingerprint: Fingerprint): number => {
  if (!isFingerprint(fingerprint)) {
    throw new Error("Invalid Fingerprint")
  }
  return fingerprint.length
}

export const getFingerprintDisplayLength = (fingerprintDisplay: FingerprintDisplay): number => {
  if (!isFingerprintDisplay(fingerprintDisplay)) {
    throw new Error("Invalid FingerprintDisplay")
  }
  return getUTF8StringLength(fingerprintDisplay)
}

export const compareFingerprints = (a: Fingerprint, b: Fingerprint): boolean => {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

export const fingerprintStartsWith = (fingerprint: Fingerprint, partialFingerprint: Fingerprint): boolean => {
  if (partialFingerprint.length > fingerprint.length) return false
  for (let i = 0; i < partialFingerprint.length; i++) {
    if (fingerprint[i] !== partialFingerprint[i]) return false
  }
  return true
}

export const fingerprintDisplayStartsWith = (fingerprintDisplay: FingerprintDisplay, partialFingerprintDisplay: FingerprintDisplay): boolean => {
  const fingerprint = fromFingerprintDisplay(fingerprintDisplay)
  const partialFingerprint = fromFingerprintDisplay(partialFingerprintDisplay)
  return fingerprintStartsWith(fingerprint, partialFingerprint)
}

export const sliceFingerprint = (fingerprint: Fingerprint, length?: number): Fingerprint => {
  if (!isFingerprint(fingerprint)) {
    throw new Error("Invalid Fingerprint")
  }
  if (length === undefined) {
    return fingerprint
  }
  return fingerprint.slice(0, length)
}

export const sliceFingerprintDisplay = (fingerprintDisplay: FingerprintDisplay, length?: number): FingerprintDisplay => {
  const fingerprint = fromFingerprintDisplay(fingerprintDisplay)
  const slicedFingerprint = sliceFingerprint(fingerprint, length)
  return displayFingerprint(slicedFingerprint)
}

export const isFingerprintDisplay = (value: unknown): value is FingerprintDisplay => {
  if (isNonEmptyString(value) === false) return false
  try {
    const characters = splitGraphemeString(value)
    if (characters.length === 0) return false
    characters.map(char => getFingerprintIndex(char))
    return true
  } catch {
    return false
  }
}

export const displayFingerprint = (fingerprint: Fingerprint): FingerprintDisplay => {
  return fingerprint.map((index: Base32) => getFingerprintChar(index)).join("")
}

export const normalizeFingerprintDisplay = (fingerprintDisplay: FingerprintDisplay): FingerprintDisplay => {
  try {
    return displayFingerprint(fromFingerprintDisplay(fingerprintDisplay))
  } catch {
    throw new Error("Invalid FingerprintDisplay")
  }
}

export const isNormalizedFingerprintDisplay = (fingerprintDisplay: FingerprintDisplay): boolean => {
  return fingerprintDisplay === normalizeFingerprintDisplay(fingerprintDisplay)
}
