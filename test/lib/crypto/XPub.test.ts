import { assert } from "@std/assert"
import { generateXPub } from "../../../KeyPair.ts"
import { isXPub } from "../../../lib/crypto/XPub.ts"

Deno.test("isXPub", () => {
  const xPub = generateXPub("ECDSA", "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about")
  assert(isXPub(xPub))
})