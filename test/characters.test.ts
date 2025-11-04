import { assertEquals } from "@std/assert"
import { getFingerprintIndex, getFingerprintChar } from "../lib/characters.ts"

Deno.test("getFingerprintIndex", () => {
  assertEquals(getFingerprintIndex("😀"), 0)
  assertEquals(getFingerprintIndex("🎄"), 26)
  assertEquals(getFingerprintIndex("☁"), 30)
})

Deno.test("getFingerprintChar", () => {
  assertEquals(getFingerprintChar(0), "😀")
  assertEquals(getFingerprintChar(26), "🎄")
  assertEquals(getFingerprintChar(30), "☁️")
})
