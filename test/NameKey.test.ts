import { assert, assertEquals, assertFalse } from "@std/assert"
import mockData from "./data.mock.ts"
import { toNameKey, isNameKey } from "../NameKey.ts"
import { parseNameKey } from "@vanice/types";

Deno.test("toNameKey", () => {
  assertEquals(toNameKey(mockData[0].name, mockData[0].primaryKey), "Vanic|2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N503")
})

Deno.test("isNameKey", () => {
  assert(isNameKey("Vanic|2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N503"))
  assertFalse(isNameKey(mockData[0].primaryKey))
})

Deno.test("parseNameKey", () => {
  const [primaryKey, name, nameKey] = parseNameKey("Vanic|2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N503")
  assertEquals(primaryKey, mockData[0].primaryKey)
  assertEquals(name, "Vanic")
  assertEquals(nameKey, "Vanic|2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N503")
})