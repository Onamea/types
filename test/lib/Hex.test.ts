import { assertEquals, assertThrows } from "@std/assert"
import { toHex, fromHex, toLowerCaseHex } from "../../lib/Hex.ts"

Deno.test("toHex", () => {
  const arr = new Uint8Array([0, 1, 2, 3, 4, 5, 10, 15, 16, 255])
  const hex = toHex(arr)
  assertEquals(hex, "0001020304050a0f10ff")
})
  
Deno.test("round trip", () => {
  const arr = new Uint8Array([
    3, 226, 170,  22,  57, 214,  30, 162,
   13,  44,  29, 187, 157, 180,  29,  46,
  119,  22, 159, 168,   7,  69,  26, 215,
  176, 245, 217,  61, 113,   6, 168, 135,
   86
  ])
  const hex = toHex(arr)
  assertEquals(fromHex(hex), arr)
})

Deno.test("toLowerCaseHex", () => {
  const hex = "AF120123FF669987BC54320000117890AF120123FF669987BC54320000117890"
  const lowerCaseHex = "af120123ff669987bc54320000117890af120123ff669987bc54320000117890"
  assertEquals(toLowerCaseHex(hex), lowerCaseHex)
  assertThrows(() => toLowerCaseHex("Not a Hex"))
})
