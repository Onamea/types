import { assertEquals, assertNotEquals } from "@std/assert"
import { generateMnemonic } from "../../../lib/crypto/Mnemonic.ts"
import { generateKeyPair, keyPairFromMnemonic } from "../../../lib/crypto/Crypto_Schnorr.ts"

Deno.test("generateKeyPair with mnemonic", () => {
  const { mnemonic: mnemonic12 } = generateKeyPair(12)
  assertEquals(mnemonic12?.length, 12)

  const { mnemonic: mnemonic24 } = generateKeyPair(24)
  assertEquals(mnemonic24?.length, 24)
})

Deno.test("keyPairFromMnemonic returns different keyPair when passphrase supplied", () => {
  const mnemonic = generateMnemonic(12)
  const { publicKeyDisplay } = keyPairFromMnemonic(mnemonic)
  const { publicKeyDisplay: publicKeyDisplayWithPassphrase } = keyPairFromMnemonic(mnemonic, "passphrase")
  assertNotEquals(publicKeyDisplay, publicKeyDisplayWithPassphrase)
})
