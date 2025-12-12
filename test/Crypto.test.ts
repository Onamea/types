import { assert, assertEquals, assertRejects } from "@std/assert"
import mockData from "./data.mock.ts"
import { displayPrivateKey, displayPublicKey, displaySignature, identify, isPrivateKey, isPrivateKeyDisplay, isPublicKey, isPublicKeyDisplay, isSignature, isSignatureDisplay } from "../Crypto.ts"
import { messageToHash } from "../lib/Hash.ts"
import { sign } from "../lib/crypto/Cryptos.ts"
import { toNameKey } from "../NameKey.ts"
import { primaryKeyToFingerprintedName } from "@vanice/types"

const hash = await messageToHash("Hello World")
const signature = await sign(mockData[0].cryptoName, hash, mockData[0].privateKey)

Deno.test("isPublicKey", () => {  
  assert(isPublicKey(mockData[0].cryptoName, mockData[0].publicKey))
  assert(isPublicKey(mockData[0].publicKey))
})

Deno.test("isPublicKeyDisplay, displayPublicKey", () => {
  assert(isPublicKeyDisplay(mockData[0].cryptoName, displayPublicKey(mockData[0].cryptoName, mockData[0].publicKey)))
  assert(isPublicKeyDisplay(displayPublicKey(mockData[0].publicKey)))
})

Deno.test("isPrivateKey", () => {  
  assert(isPrivateKey(mockData[0].cryptoName, mockData[0].privateKey))
  assert(isPrivateKey(mockData[0].privateKey))
})

Deno.test("isPrivateKeyDisplay, displayPrivateKey", () => {
  assert(isPrivateKeyDisplay(mockData[0].cryptoName, displayPrivateKey(mockData[0].cryptoName, mockData[0].privateKey)))
  assert(isPrivateKeyDisplay(displayPrivateKey(mockData[0].privateKey)))
})

Deno.test("isSignature", () => {
  assert(isSignature(mockData[0].cryptoName, signature))
  assert(isSignature(signature))
})

Deno.test("isSignatureDisplay, displaySignature", () => {
  assert(isSignatureDisplay(mockData[0].cryptoName, displaySignature(mockData[0].cryptoName, signature)))
  assert(isSignatureDisplay(displaySignature(signature)))
})

Deno.test("identify NameKey", async () => {

  const nameKeyMockData = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const [nameKey, keyPair] = await identify(nameKeyMockData, mockData[0].privateKey)
  assertEquals(nameKey, nameKeyMockData)
  assertEquals(keyPair.privateKey, mockData[0].privateKey)
  assertEquals(keyPair.publicKey, mockData[0].publicKey)

  await assertRejects(async () => await identify(nameKeyMockData, mockData[1].privateKey))
}) 

Deno.test("identify FingerprintedName", async () => {
  const nameKeyMockData = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const [fingerprintedName] = await primaryKeyToFingerprintedName(mockData[0].primaryKey, mockData[0].name)
  const [nameKey, keyPair] = await identify(fingerprintedName, mockData[0].privateKey)
  assertEquals(nameKey, nameKeyMockData)
  assertEquals(keyPair.privateKey, mockData[0].privateKey)
  assertEquals(keyPair.publicKey, mockData[0].publicKey)

  await assertRejects(async () => await identify(fingerprintedName, mockData[1].privateKey))
})