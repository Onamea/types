import { assertEquals } from "@std/assert"
import { displayHex, fromHex } from "../../../lib/utils/displayHex.ts"

Deno.test("displayHex", () => {
  const arr = new Uint8Array([0, 1, 2, 3, 4, 5, 10, 15, 16, 255])
  const hex = displayHex(arr)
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
  const hex = displayHex(arr)
  assertEquals(fromHex(hex), arr)
})