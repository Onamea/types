import { assert, assertFalse } from "@std/assert"
import { isCryptoName } from "../../../lib/crypto/CryptoNames.ts"

Deno.test("isCryptoName", () => {
  assert(isCryptoName("Ed25519"))
  assert(isCryptoName("ECDSA"))
  assert(isCryptoName("Schnorr"))
  assertFalse(isCryptoName("RSA"))
  assertFalse(isCryptoName("schnorr"))
})