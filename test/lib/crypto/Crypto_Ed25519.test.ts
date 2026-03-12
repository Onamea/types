import { assertThrows } from "@std/assert"
import { generateMnemonic } from "../../../lib/crypto/Mnemonic.ts"
import { keyPairFromMnemonic } from "../../../lib/crypto/Crypto_Ed25519.ts"

Deno.test("keyPairFromMnemonic throws for Ed25519", () => {
  const mnemonic = generateMnemonic(12)
  assertThrows(() => keyPairFromMnemonic(mnemonic))
})
