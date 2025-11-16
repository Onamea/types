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
  assert(typeof mnemonic12 === "string")
  assertEquals(mnemonic12.split(" ").length, 12)

  const { mnemonic: mnemonic24 } = generateKeyPair(24)
  assert(typeof mnemonic24 === "string")
  assertEquals(mnemonic24.split(" ").length, 24)
})