import { assert, assertEquals, assertFalse, assertThrows } from "@std/assert"
import { 
  type FingerprintedName,
  isName, 
  isAcceptedName, 
  isNameOrFingerprintedName, 
  isFingerprintedName, 
  analyzeFingerprintedName, 
  nameBelongsToPrimaryKey, 
  toPrimaryName,
  parseFingerprintedName,
  fingerprintedNameBelongsToPrimaryKey,
  parseName,
  fingerprintedNameBelongsToNameKey,
  createFingerprintedName,
  nameKeyToFingerprintedName
} from "../Name.ts"
import { type NameKey, toNameKey } from "../NameKey.ts"
import mockData from "./data.mock.ts"

Deno.test("isName", () => {
  // Valid names
  assert(isName("mike"))
  assert(isName("MikeS"))
  
  // Invalid cases
  assertFalse(isName("")) // Empty string not allowed
  assertFalse(isName("Mike!")) // Special characters not allowed
})

Deno.test("toPrimaryName", () => {
  assertEquals(toPrimaryName("M1KE"), "M1KE")
  assertEquals(toPrimaryName("Mike"), "M1KE")
})

Deno.test("createFingerprintedName", () => {
  const name = "Mike"
  const fingerprintDisplay = "😀"
  assertEquals(createFingerprintedName(name, fingerprintDisplay), "Mike😀")
  assertEquals(createFingerprintedName(mockData[0]!.name, mockData[0]!.fingerprintDisplay), mockData[0]!.fingerprintedName) 
})

Deno.test("isFingerprintedName", () => {
  // Valid fingerprinted names
  assert(isFingerprintedName("Mike😀"))
  assert(isFingerprintedName("Anna🎄"))
  assert(isFingerprintedName("John☁🎄"))
  assert(isFingerprintedName("1Mike😀")) // Name starting with number

  // Invalid cases
  assertFalse(isFingerprintedName("Mike")) // No fingerprint
  assertFalse(isFingerprintedName("")) // Empty string
  assertFalse(isFingerprintedName("$😀")) // Invalid name
  assertFalse(isFingerprintedName(null)) // Null value
})

Deno.test("isAcceptedName", () => {
  // Names with length >= 4
  assert(isAcceptedName("Mike"))
  assert(isAcceptedName("Anna🌲"))
  assert(isAcceptedName("John☁🌲"))

  // Names with length < 4
  assertFalse(isAcceptedName(""))
  assertFalse(isAcceptedName("Tom"))
  assertFalse(isAcceptedName("Al"))
})

Deno.test("isNameOrFingerprintedName", () => {
  assert(isNameOrFingerprintedName("Mike"))
  assert(isNameOrFingerprintedName("Mike😀"))
  assert(isNameOrFingerprintedName("Mike❤✒☀☕⚡🔥"))
  assertFalse(isNameOrFingerprintedName(""))
  assertFalse(isNameOrFingerprintedName("Mike!"))
  assertFalse(isNameOrFingerprintedName("😀"))
})

Deno.test("parseFingerprintedName", () => {
  const [name, fingerprintDisplay] = parseFingerprintedName("Mike😀" as FingerprintedName)
  assertEquals(name, "Mike")
  assertEquals(fingerprintDisplay, "😀")
  assertThrows(() => parseFingerprintedName("Mike" as FingerprintedName))
  assertThrows(() => parseFingerprintedName("$" as FingerprintedName))
  assertThrows(() => parseFingerprintedName("$😀" as FingerprintedName))
  assertThrows(() => parseFingerprintedName("" as FingerprintedName))
})

Deno.test("parseName", () => {
  const [name, fingerprintDisplay] = parseName("Mike😀")
  assertEquals(name, "Mike")
  assertEquals(fingerprintDisplay, "😀")
  const [name1, fingerprintDisplay1] = parseName("Mike")
  assertEquals(name1, "Mike")
  assertEquals(fingerprintDisplay1, undefined)
})

Deno.test("analyzeFingerprintedName", () => {
  const result = analyzeFingerprintedName("Mike😀" as FingerprintedName)
  assertEquals(result.name, "Mike")
  assertEquals(result.fingerprintDisplay, "😀")
  assertEquals(result.fingerprintedName, "Mike😀")
  assertEquals(result.nameLength, 4)
  assertEquals(result.fingerprintLength, 1)
  assertEquals(result.totalLength, 5)
  assertEquals(analyzeFingerprintedName("Mike❤✒☀☕⚡🔥" as FingerprintedName).fingerprintLength, 6)
})

Deno.test("nameBelongsToPrimaryKey", () => {
  assert(nameBelongsToPrimaryKey("Mike", "M1KEXYZABCDEFGHIJKLMNOPQRSTUVWX1234567890ABCDEFGH3"))
  assertFalse(nameBelongsToPrimaryKey("Anna", "M1KEXYZABCDEFGHIJKLMNOPQRSTUVWX1234567890ABCDEFGH3"))
  assert(nameBelongsToPrimaryKey(mockData[0]!.name, mockData[0]!.primaryKey))
  assert(nameBelongsToPrimaryKey(mockData[1]!.name, mockData[1]!.primaryKey))
})

Deno.test("fingerprintedNameBelongsToPrimaryKey", async () => {
  assert(await fingerprintedNameBelongsToPrimaryKey(mockData[0]!.fingerprintedName, mockData[0]!.primaryKey))
  assert(await fingerprintedNameBelongsToPrimaryKey(mockData[1]!.fingerprintedName, mockData[1]!.primaryKey))
})

Deno.test("fingerprintedNameBelongsToNameKey", async () => {  
  assert(await fingerprintedNameBelongsToNameKey(mockData[0]!.fingerprintedName, mockData[0]!.nameKey as NameKey))
  assert(await fingerprintedNameBelongsToNameKey(mockData[1]!.fingerprintedName, mockData[1]!.nameKey as NameKey))
  assert(await fingerprintedNameBelongsToNameKey(mockData[2]!.fingerprintedName, mockData[2]!.nameKey as NameKey))
  assert(await fingerprintedNameBelongsToNameKey(mockData[3]!.fingerprintedName, mockData[3]!.nameKey as NameKey))
  assert(await fingerprintedNameBelongsToNameKey(mockData[4]!.fingerprintedName, mockData[4]!.nameKey as NameKey))
})

Deno.test("nameKeyToFingerprintedName", async () => {
  const nameKey = toNameKey(mockData[0]!.name, mockData[0]!.primaryKey)
  const fingerprintedName = await nameKeyToFingerprintedName(nameKey)
  assertEquals(fingerprintedName, mockData[0]!.fingerprintedName)
})
