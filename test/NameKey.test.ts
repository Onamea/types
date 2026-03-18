import { assert, assertThrows, assertEquals, assertFalse } from "@std/assert"
import mockData from "./data.mock.ts"
import { type NameKey, toNameKey, isNameKey, parseNameKey } from "../NameKey.ts"

Deno.test("toNameKey", () => {
  assertEquals(toNameKey(mockData[0]!.name, mockData[0]!.primaryKey), "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")
  assertThrows(() => toNameKey(mockData[0]!.primaryKey, mockData[0]!.name))
  assertThrows(() => toNameKey(mockData[0]!.primaryKey, "Bob"))
})

Deno.test("isNameKey", () => {
  assert(isNameKey("Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031"))
  assertFalse(isNameKey(mockData[0]!.primaryKey))
})

Deno.test("parseNameKey", () => {
  const [primaryKey, name, nameKey] = parseNameKey("Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")
  assertEquals(primaryKey, mockData[0]!.primaryKey)
  assertEquals(name, "Vanic")
  assertEquals(nameKey, "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")
})

Deno.test("parseNameKey without delimiter", () => {
  const [primaryKey, name, nameKey] = parseNameKey("Vanic2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031" as NameKey)
  assertEquals(primaryKey, mockData[0]!.primaryKey)
  assertEquals(name, "Vanic")
  assertEquals(nameKey, "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031")

  assertThrows(() => parseNameKey(mockData[0]!.primaryKey as NameKey))
})
