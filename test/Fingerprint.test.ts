import { assert, assertEquals, assertFalse, assertThrows } from "@std/assert"
import mockData from "./data.mock.ts"
import { 
  compareFingerprints, 
  displayFingerprint, 
  fingerprintStartsWith, 
  getFingerprintDisplayLength, 
  getFingerprintLength, 
  isFingerprint, 
  isFingerprintDisplay, 
  isNormalizedFingerprintDisplay, 
  normalizeFingerprintDisplay, 
  fromFingerprintDisplay, 
  sliceFingerprint,
  sliceFingerprintDisplay, 
  toFingerprintDisplay,
  toFingerprint
} from "../Fingerprint.ts"

Deno.test("fromFingerprintDisplay", () => {
  assertEquals(fromFingerprintDisplay("😀"), [0])
  assertEquals(fromFingerprintDisplay("⏰😀☂️☔️❤"), [31, 0, 27, 27, 3])
  assertThrows(() => fromFingerprintDisplay(""))
})

Deno.test("isFingerprint", () => {
  assert(isFingerprint([4]))
  assert(isFingerprint([4, 31, 5]))
  assertFalse(isFingerprint([]))
})

Deno.test("toFingerprint", async () => {
  assertEquals(await toFingerprint("1"), [
    13, 14,  3, 11,  4, 28, 31, 31,  6, 19, 30,
    14,  3,  7, 11, 11, 16,  1,  7, 15, 30, 22,
    17, 31, 10, 29,  3, 26, 27,  9,  7, 10, 20,
     8, 23, 17, 26, 18, 14,  0,  3, 25,  9, 13,
    27, 13, 28,  7, 11, 13,  5, 16
  ])
  assertEquals(await toFingerprint(mockData[0]!.nameKey), [
     3, 27,  1,  1, 31, 29,  2, 15, 30, 14,  8,
    28,  3,  3, 12, 21,  9, 22,  4, 12, 30, 14,
    10,  6, 22, 11, 25, 24,  9, 10,  5,  4, 30,
     9, 26, 13, 15, 12, 27,  9,  7, 28,  1, 24,
    14, 15, 31,  5, 31,  7, 31, 16
  ])
})

Deno.test("toFingerprintDisplay", async () => {
  assertEquals(await toFingerprintDisplay("1"), "🌙⚡️❤️⚽💪🌸⏰⏰👍👑☁️⚡️❤️🙏⚽⚽🎁✒️🙏🔥☁️🎉🏠⏰✈️🦋❤️🎄☔️🏁🙏✈️🎵☃️☕️🏠🎄🔑⚡️😀❤️☀️🏁🌙☔️🌙🌸🙏⚽🌙⭐🎁")
  assertEquals(await toFingerprintDisplay(mockData[0]!.nameKey), mockData[0]!.fingerprintDisplay)
})

Deno.test("getFingerprintLength", () => {
  assertEquals(3, getFingerprintLength([1, 2, 3]))
})

Deno.test("compareFingerprints", () => {
  assert(compareFingerprints([1, 2, 3], [1, 2, 3]))
  assertFalse(compareFingerprints([1, 2, 3, 4], [1, 2, 3]))
})

Deno.test("fingerprintStartsWith", () => {
  assert(fingerprintStartsWith([1, 2, 3], [1]))
  assertFalse(fingerprintStartsWith([31, 2, 3], [22]))
})

Deno.test("sliceFingerprint", () => {
  assertEquals(sliceFingerprint([1, 2, 3], 2), [1, 2])
})

Deno.test("sliceFingerprintDisplay", () => {
  assertEquals(sliceFingerprintDisplay("⏰😀☂️☔️❤", 2), "⏰😀")
})

Deno.test("isFingerprintDisplay", () => {
  assert(isFingerprintDisplay("⏰😀☂️☔️❤"))
  assertFalse(isFingerprintDisplay(""))
})

Deno.test("displayFingerprint", () => {
  assertEquals(displayFingerprint([31, 0, 27, 27, 3]), "⏰😀☔️☔️❤️")
})

Deno.test("getFingerprintDisplayLength", () => {
  assertEquals(5, getFingerprintDisplayLength("⏰😀☔️☔️❤️"))
})

Deno.test("isNormalizedFingerprintDisplay", () => {
  assertFalse(isNormalizedFingerprintDisplay("⏰😀☂️☔️❤"))
  assert(isNormalizedFingerprintDisplay("⏰😀☔️☔️❤️"))
})

Deno.test("normalizeFingerprintDisplay", () => {
  assertEquals(normalizeFingerprintDisplay("⏰😀☂️☔️❤"), "⏰😀☔️☔️❤️")
})
