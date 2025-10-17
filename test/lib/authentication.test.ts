import { assert, assertFalse, assertEquals } from "@std/assert"
import { getPublicKey } from "@noble/secp256k1"
import { generateKeyPair, keyPairFromPrivateKey, sign, verify } from "../../lib/authentication.ts"
import { publicKeyToPrimaryKey } from "../../PublicKey.ts"
import { messageToHash } from "../../lib/Hash.ts"

Deno.test("sign and verify roundtrip", async () => {

  // Test data
  const name = "Alice"
  const privateKey = new Uint8Array([
    228, 204, 24,   2, 214,   9, 156, 252,
    180,  69,  7, 125,  40,   6, 208, 146,
    120, 219,  5, 121, 122, 219, 230, 217,
    217, 200, 75, 158, 255, 172,  94,  76
  ])
  const publicKey = getPublicKey(privateKey)
  const primaryKey = publicKeyToPrimaryKey(publicKey)

  // Hash the data
  const message = `${ primaryKey }\n${ name }`
  const hash = await messageToHash(message)

  // Sign the data
  const signature = await sign(hash, privateKey)
  
  // Verify the signature
  assert(verify(hash, signature, publicKey))

  // Verify fails with wrong message
  const alteredMessage = `${ primaryKey }\nJohn`
  const alteredHash = await messageToHash(alteredMessage)
  assertFalse(verify(alteredHash, signature, publicKey))
})

Deno.test("generateKeyPair", () => {
  const [privateKey, publicKey] = generateKeyPair()
  assert(privateKey instanceof Uint8Array)
  assert(publicKey instanceof Uint8Array)
})

Deno.test("keyPairFromPrivateKey", () => {
  const [publicKey, privateKey] = generateKeyPair()
  assertEquals(keyPairFromPrivateKey(privateKey)[0], publicKey)
})