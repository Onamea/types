import { assertEquals } from "@std/assert/equals"
import splitGraphemeString from "../../../lib/utils/splitGraphemeString.ts"

Deno.test("splitGraphemeString", () => {
  assertEquals(splitGraphemeString("👨‍👩‍👧‍👦🏳️‍🌈👍🏽🇺🇸"), ["👨‍👩‍👧‍👦", "🏳️‍🌈", "👍🏽", "🇺🇸"]) // multi-codepoint emojis
  assertEquals(splitGraphemeString("😀❤⏰❤️☔"), ["😀", "❤", "⏰", "❤️", "☔"]) // fingerprint emojis
})