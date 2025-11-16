import { assert, assertEquals } from "@std/assert"
import { generateKeyPair } from "../../../lib/crypto/Crypto_ECDSA.ts"

Deno.test("generateKeyPair with mnemonic", () => {
  const { mnemonic: mnemonic12 } = generateKeyPair(12)
  assert(typeof mnemonic12 === "string")
  assertEquals(mnemonic12.split(" ").length, 12)

  const { mnemonic: mnemonic24 } = generateKeyPair(24)
  assert(typeof mnemonic24 === "string")
  assertEquals(mnemonic24.split(" ").length, 24)
})
