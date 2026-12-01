import { assert, assertThrows, assertEquals, assertFalse } from "@std/assert"
import mockData from "./data.mock.ts"
import { 
  type NameKey, 
  toNameKey, 
  isNameKey, 
  parseNameKey, 
  toCanonical,
  nameKeyToPrimaryKey, 
  nameKeyToFingerprint, 
  nameKeyToFingerprintDisplay, 
  fingerprintBelongsToNameKey, 
  fingerprintDisplayBelongsToNameKey, 
  nameKeyToPublicKey, 
  publicKeyToNameKey 
} from "../NameKey.ts"
import { sliceFingerprintDisplay } from "../Fingerprint.ts"
import { displayPublicKey } from "../Crypto.ts"

Deno.test("toNameKey", () => {
  assertEquals(toNameKey(mockData[0]!.name, mockData[0]!.primaryKey), "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")
  assertThrows(() => toNameKey(mockData[0]!.primaryKey, mockData[0]!.name))
  assertThrows(() => toNameKey(mockData[0]!.primaryKey, "Bob"))
})

Deno.test("isNameKey", () => {
  assert(isNameKey("Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031"))
  assertFalse(isNameKey("Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031@extra"))
  assertFalse(isNameKey("Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031@"))
  assertFalse(isNameKey("Vanic2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031"))
  assertFalse(isNameKey(mockData[0]!.primaryKey))
  assertFalse(isNameKey(undefined))
})

Deno.test("parseNameKey", () => {
  const [primaryKey, name, nameKey] = parseNameKey("Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")
  assertEquals(primaryKey, mockData[0]!.primaryKey)
  assertEquals(name, "Vanic")
  assertEquals(nameKey, "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")
  assertThrows(() => parseNameKey(`${ nameKey }@extra`))
  assertThrows(() => parseNameKey(`${ nameKey }@`))

  const emptySuffix = `${ mockData[0]!.primaryKey }@`
  assertEquals(parseNameKey(emptySuffix)[2], emptySuffix)
})

Deno.test("parseNameKey without delimiter", () => {
  const [primaryKey, name, nameKey] = parseNameKey("Vanic2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031" as NameKey)
  assertEquals(primaryKey, mockData[0]!.primaryKey)
  assertEquals(name, "Vanic")
  assertEquals(nameKey, "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")

  assertThrows(() => parseNameKey(mockData[0]!.primaryKey as NameKey))
})

Deno.test("toCanonical", () => {
  const canonical = "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031"
  const withoutDelimiter = "Vanic2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031" as NameKey

  assertEquals(toCanonical(canonical), canonical)
  assertEquals(toCanonical(withoutDelimiter), canonical)
  assertThrows(() => toCanonical("Vanic@invalid"))
  assertThrows(() => toCanonical(mockData[0]!.primaryKey as NameKey))
  assertThrows(() => toCanonical(`${ canonical }@extra`))
  assertThrows(() => toCanonical(`${ canonical }@`))
})

Deno.test("publicKeyToNameKey", () => {
  const nameKey = publicKeyToNameKey(mockData[0]!.name, mockData[0]!.cryptoName, mockData[0]!.publicKey)
  assertEquals(nameKey, mockData[0]!.nameKey)
  const nameKey1 = publicKeyToNameKey(mockData[0]!.name, mockData[0]!.cryptoName, displayPublicKey(mockData[0]!.publicKey))
  assertEquals(nameKey1, mockData[0]!.nameKey)
})

Deno.test("nameKeyToPrimaryKey", () => {  
  const primaryKey = mockData[0]!.primaryKey
  const nameKey = toNameKey(mockData[0]!.name, primaryKey)
  assertEquals(nameKeyToPrimaryKey(nameKey), primaryKey)
})

Deno.test("nameKeyToPublicKey", () => {
  const [cryptoName, publicKey] = nameKeyToPublicKey(mockData[0]!.nameKey)
  assertEquals(cryptoName, mockData[0]!.cryptoName)
  assertEquals(publicKey, mockData[0]!.publicKey)
})

Deno.test("nameKeyToFingerprint", async () => {
  assertEquals(await nameKeyToFingerprint(mockData[0]!.nameKey), mockData[0]!.fingerprint)
  assertEquals(await nameKeyToFingerprint(mockData[1]!.nameKey), mockData[1]!.fingerprint)
  assertEquals(await nameKeyToFingerprint(mockData[2]!.nameKey), mockData[2]!.fingerprint)
  assertEquals(await nameKeyToFingerprint(mockData[3]!.nameKey), mockData[3]!.fingerprint)
  assertEquals(await nameKeyToFingerprint(mockData[4]!.nameKey), mockData[4]!.fingerprint)
})

Deno.test("nameKeyToFingerprintDisplay", async () => {
  assertEquals(await nameKeyToFingerprintDisplay(mockData[0]!.nameKey), mockData[0]!.fingerprintDisplay)
  assertEquals(await nameKeyToFingerprintDisplay(mockData[1]!.nameKey), mockData[1]!.fingerprintDisplay)
  assertEquals(await nameKeyToFingerprintDisplay(mockData[2]!.nameKey), mockData[2]!.fingerprintDisplay)
  assertEquals(await nameKeyToFingerprintDisplay(mockData[3]!.nameKey), mockData[3]!.fingerprintDisplay)
  assertEquals(await nameKeyToFingerprintDisplay(mockData[4]!.nameKey), mockData[4]!.fingerprintDisplay)
})

Deno.test("fingerprintBelongsToNameKey", async () => {
  assert(await fingerprintBelongsToNameKey(mockData[0]!.nameKey, mockData[0]!.fingerprint))
  assert(await fingerprintBelongsToNameKey(mockData[1]!.nameKey, mockData[1]!.fingerprint))
})

Deno.test("fingerprintDisplayBelongsToNameKey", async () => {
  assert(await fingerprintDisplayBelongsToNameKey(mockData[0]!.nameKey, mockData[0]!.fingerprintDisplay))
  assert(await fingerprintDisplayBelongsToNameKey(mockData[1]!.nameKey, mockData[1]!.fingerprintDisplay))
  assert(await fingerprintDisplayBelongsToNameKey(mockData[1]!.nameKey, sliceFingerprintDisplay(mockData[1]!.fingerprintDisplay, 6)))
})
