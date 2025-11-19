import { assert, assertEquals } from "@std/assert"
import { getPublicKey, utils } from "@noble/secp256k1"
import { isPublicKeyUncompressed, toPublicKeyUncompressed, fromPublicKeyUncompressed, generateKeyPair } from "../../../lib/crypto/Crypto_ECDSA.ts"

Deno.test("isPublicKeyUncompressed", () => {
  const privateKey = utils.randomSecretKey()
  const publicKeyUncompressed = getPublicKey(privateKey, false)
  assert(isPublicKeyUncompressed(publicKeyUncompressed))
})

Deno.test("toPublicKeyUncompressed, fromPublicKeyUncompressed", () => {  
  const privateKey = utils.randomSecretKey()
  const publicKeyUncompressed = getPublicKey(privateKey, false)
  const publicKey = fromPublicKeyUncompressed(publicKeyUncompressed)
  assertEquals(toPublicKeyUncompressed(publicKey), publicKeyUncompressed)
})

Deno.test("generateKeyPair with mnemonic", () => {
  const { mnemonic: mnemonic12 } = generateKeyPair(12)
  assertEquals(mnemonic12?.length, 12)

  const { mnemonic: mnemonic24 } = generateKeyPair(24)
  assertEquals(mnemonic24?.length, 24)
})