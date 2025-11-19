import { assertEquals } from "@std/assert"
import { generateKeyPair } from "../../../lib/crypto/Crypto_ECDSA.ts"

Deno.test("generateKeyPair with mnemonic", () => {
  const { mnemonic: mnemonic12 } = generateKeyPair(12)
  assertEquals(mnemonic12?.length, 12)

  const { mnemonic: mnemonic24 } = generateKeyPair(24)
  assertEquals(mnemonic24?.length, 24)
})
