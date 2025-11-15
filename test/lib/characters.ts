import { assert, assertFalse } from "@std/assert"
import { isPrimaryChars } from "../../lib/characters.ts"

Deno.test("isPrimaryChars", () => {
  assert(isPrimaryChars("ABKCN21R65CU8HB736HNYJG0G1UQC4XX2VCAJNPBKVRG3PF4G"))
  assertFalse(isPrimaryChars("Mike"))
})

