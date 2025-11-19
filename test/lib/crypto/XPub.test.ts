import { assert } from "@std/assert"
import { isXPub, generateXPub } from "../../../lib/crypto/XPub.ts"

Deno.test("isXPub", () => {
  const xPub = generateXPub("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about".split(" "))
  assert(isXPub(xPub))
})