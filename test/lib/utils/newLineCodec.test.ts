// These WILL match (and be converted to newlines):
//"hello\\nworld"     // → "hello\nworld"
//"text\\\\\\nmore"   // → "text\\\nmore" (even number of \ before \n)

// These WON'T match (stay as literal \n):
//"literal\\\\n"      // Stays as "literal\\n" (odd number of \ before \n)
//"keep\\\\\\\\n"
import { assertEquals } from "@std/assert"
import { decodeNewLines, encodeNewLines } from "../../../lib/utils/newLineCodec.ts"

Deno.test("encodeNewLines", () => {
  assertEquals(encodeNewLines("Line 1\nLine 2\nLine 3"), "Line 1\\nLine 2\\nLine 3")
  assertEquals(encodeNewLines("Line 1\\nLine 2"), "Line 1\\nLine 2")
  assertEquals(encodeNewLines("Line 1\\\nLine 2"), "Line 1\\\\nLine 2")
})

Deno.test("decodeNewLines", () => {
  assertEquals(decodeNewLines("hello\nworld"), "hello\nworld")
  assertEquals(decodeNewLines("hello\\nworld"), "hello\nworld")
  assertEquals(decodeNewLines("hello\\\nworld"), "hello\\\nworld")
  assertEquals(decodeNewLines("hello\\\\nworld"), "hello\\\\nworld")
  assertEquals(decodeNewLines("hello\\\\\nworld"), "hello\\\\\nworld")
  assertEquals(decodeNewLines("hello\\\\\\nworld"), "hello\\\\\nworld")
})