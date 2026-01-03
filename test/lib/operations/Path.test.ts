import { assert, assertEquals } from "@std/assert"
import { isPath, isPathString, parsePathString, toPathString } from "../../../lib/operations/Path.ts"

Deno.test("isPathString", () => {
  assert(isPathString("Test👑🎵😀😀"))
  assert(isPathString("Me👑🎵😀/id-1"))
})

Deno.test("parsePathString", () => {
  assertEquals(parsePathString("Me👑🎵😀"), ["Me👑🎵😀"])
  assertEquals(parsePathString("Me👑🎵😀/id-1").length, 2)
  assertEquals(parsePathString("/Me👑🎵😀/id-2/"), ["Me👑🎵😀", "id-2"])
})

Deno.test("isPath, toPathString", () => {
  const path = ["Test👑", "Music🎵"]
  assert(isPath(path))
  assertEquals(toPathString(path), "Test👑/Music🎵")
})
