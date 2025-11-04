import { assert, assertEquals, assertFalse } from "@std/assert"
import { isPublicKey, isPrivateKey, primaryKeyToPublicKey, publicKeyToPrimaryKey, isPrimaryKey, sign, verify, generateKeyPair, keyPairFromPrivateKey, isSignature } from "../../../lib/crypto/Cryptos.ts"
import mockData from "../../data.mock.ts"
import { messageToHash } from "../../../lib/Hash.ts"

Deno.test("isPublicKey", () => {
  assert(isPublicKey(mockData[0].cryptoName, mockData[0].publicKey))
  assert(isPublicKey(mockData[1].cryptoName, mockData[1].publicKey))
  assert(isPublicKey(mockData[2].cryptoName, mockData[2].publicKey))
  assert(isPublicKey(mockData[3].cryptoName, mockData[3].publicKey))
})

Deno.test("isPrivateKey", () => {
  assert(isPrivateKey(mockData[0].cryptoName, mockData[0].privateKey))
  assert(isPrivateKey(mockData[1].cryptoName, mockData[1].privateKey))
  assert(isPrivateKey(mockData[2].cryptoName, mockData[2].privateKey))
  assert(isPrivateKey(mockData[3].cryptoName, mockData[3].privateKey))
})

Deno.test("isPrimaryKey", () => {
  assert(isPrimaryKey(mockData[0].cryptoName, mockData[0].primaryKey))
  assert(isPrimaryKey(mockData[1].cryptoName, mockData[1].primaryKey))
  assert(isPrimaryKey(mockData[2].cryptoName, mockData[2].primaryKey))
  assert(isPrimaryKey(mockData[3].cryptoName, mockData[3].primaryKey))
})

Deno.test("primaryKeyToPublicKey, publicKeyToPrimaryKey", () => {
  
  assertEquals(
    mockData[0].primaryKey,
    publicKeyToPrimaryKey(mockData[0].cryptoName, primaryKeyToPublicKey(mockData[0].cryptoName, mockData[0].primaryKey))
  )

  assertEquals(
    mockData[1].primaryKey,
    publicKeyToPrimaryKey(mockData[1].cryptoName, primaryKeyToPublicKey(mockData[1].cryptoName, mockData[1].primaryKey))
  )

  assertEquals(
    mockData[2].primaryKey,
    publicKeyToPrimaryKey(mockData[2].cryptoName, primaryKeyToPublicKey(mockData[2].cryptoName, mockData[2].primaryKey))
  )

  assertEquals(
    mockData[3].primaryKey,
    publicKeyToPrimaryKey(mockData[3].cryptoName, primaryKeyToPublicKey(mockData[3].cryptoName, mockData[3].primaryKey))
  )
})

Deno.test("isSignature", async () => {
  const hash = await messageToHash("Hello World")
  const signatureECDSA = await sign(mockData[0].cryptoName, hash, mockData[0].privateKey)
  const signatureEd25519 = await sign(mockData[2].cryptoName, hash, mockData[2].privateKey)
  const signatureSchnorr = await sign(mockData[3].cryptoName, hash, mockData[3].privateKey)

  assert(isSignature(mockData[0].cryptoName, signatureECDSA))
  assert(isSignature(mockData[2].cryptoName, signatureEd25519))
  assert(isSignature(mockData[3].cryptoName, signatureSchnorr))
})

Deno.test("sign, verify", async () => {

  // Hash the data
  const message = "Hello World"
  const alteredMessage = "Hello"
  const hash = await messageToHash(message)
  const alteredHash = await messageToHash(alteredMessage)

  // ECDSA
  const signatureECDSA = await sign(mockData[0].cryptoName, hash, mockData[0].privateKey)
  assert(await verify(mockData[0].cryptoName, hash, signatureECDSA, mockData[0].publicKey))
  assertFalse(await verify(mockData[0].cryptoName, alteredHash, signatureECDSA, mockData[0].publicKey))

  // Ed25519
  const signatureEd25519 = await sign(mockData[2].cryptoName, hash, mockData[2].privateKey)
  assert(await verify(mockData[2].cryptoName, hash, signatureEd25519, mockData[2].publicKey))
  assertFalse(await verify(mockData[2].cryptoName, alteredHash, signatureEd25519, mockData[2].publicKey))

  // Schnorr
  const signatureSchnorr = await sign(mockData[3].cryptoName, hash, mockData[3].privateKey)
  assert(await verify(mockData[3].cryptoName, hash, signatureSchnorr, mockData[3].publicKey))
  assertFalse(await verify(mockData[3].cryptoName, alteredHash, signatureSchnorr, mockData[3].publicKey))
})

Deno.test("generateKeyPair, keyPairFromPrivateKey", async () => {

  const keyPairEd25519 = await generateKeyPair("Ed25519")
  assertEquals(keyPairEd25519, keyPairFromPrivateKey("Ed25519", keyPairEd25519.privateKey))

  const keyPairECDSA = await generateKeyPair("ECDSA")
  assertEquals(keyPairECDSA, keyPairFromPrivateKey("ECDSA", keyPairECDSA.privateKey))

  const keyPairSchnorr = await generateKeyPair("Schnorr")
  assertEquals(keyPairSchnorr, keyPairFromPrivateKey("Schnorr", keyPairSchnorr.privateKey))
})