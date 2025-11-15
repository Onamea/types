import { assert, assertEquals } from "@std/assert"
import { getPublicKey, utils } from "@noble/secp256k1"
import { isPublicKeyUncompressed, toPublicKeyUncompressed, fromPublicKeyUncompressed } from "../../../lib/crypto/Crypto_ECDSA.ts"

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