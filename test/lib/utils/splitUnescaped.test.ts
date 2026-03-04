import { assertEquals } from "@std/assert"
import splitUnescaped from "../../../lib/utils/splitUnescaped.ts"

Deno.test("splitUnescaped", () => {
  const str = "Name😀/SubKey👍"
  const result = splitUnescaped(str, "/")
  assertEquals(result, ["Name😀", "SubKey👍"])
})

Deno.test("splitUnescaped", () => {
  const str = "Name😀/It\\/em"
  const result = splitUnescaped(str, "/")
  assertEquals(result, ["Name😀", "It\\/em"])
})
