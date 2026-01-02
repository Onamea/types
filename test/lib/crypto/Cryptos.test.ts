import { assert, assertEquals, assertFalse, assertThrows } from "@std/assert"
import { 
  isPublicKeyByCryptoName, 
  isPrivateKeyByCryptoName, 
  sign, 
  verify, 
  isSignatureByCryptoName, 
  isPrimaryKeyByCryptoName, 
  derivePublicKeyFromXPub, 
  isPublicKeyDisplayByCryptoName, 
  isPrivateKeyDisplayByCryptoName,
  isSignatureDisplayByCryptoName,
  generateKeyPair,
  keyPairFromPrivateKey
} from "../../../lib/crypto/Cryptos.ts"
import { displaySignatureByCryptoName } from "../../../Crypto.ts"
import mockData from "../../data.mock.ts"
import { messageToHash } from "../../../lib/Hash.ts"
import { toHex } from "../../../lib/Hex.ts"
import { maxIndex } from "../../../lib/crypto/XPub.ts"

Deno.test("isPublicKey", () => {
  assert(isPublicKeyByCryptoName(mockData[0]!.cryptoName, mockData[0]!.publicKey))
  assert(isPublicKeyByCryptoName(mockData[1]!.cryptoName, mockData[1]!.publicKey))
  assert(isPublicKeyByCryptoName(mockData[2]!.cryptoName, mockData[2]!.publicKey))
  assert(isPublicKeyByCryptoName(mockData[3]!.cryptoName, mockData[3]!.publicKey))
})

Deno.test("isPublicKeyDisplay", () => {
  assert(isPublicKeyDisplayByCryptoName(mockData[0]!.cryptoName, toHex(mockData[0]!.publicKey)))
  assert(isPublicKeyDisplayByCryptoName(mockData[1]!.cryptoName, toHex(mockData[1]!.publicKey)))
  assert(isPublicKeyDisplayByCryptoName(mockData[2]!.cryptoName, toHex(mockData[2]!.publicKey)))
  assert(isPublicKeyDisplayByCryptoName(mockData[3]!.cryptoName, toHex(mockData[3]!.publicKey)))
})

Deno.test("isPrivateKey", () => {
  assert(isPrivateKeyByCryptoName(mockData[0]!.cryptoName, mockData[0]!.privateKey))
  assert(isPrivateKeyByCryptoName(mockData[1]!.cryptoName, mockData[1]!.privateKey))
  assert(isPrivateKeyByCryptoName(mockData[2]!.cryptoName, mockData[2]!.privateKey))
  assert(isPrivateKeyByCryptoName(mockData[3]!.cryptoName, mockData[3]!.privateKey))
})

Deno.test("isPrivateKeyDisplay", () => {
  assert(isPrivateKeyDisplayByCryptoName(mockData[0]!.cryptoName, toHex(mockData[0]!.privateKey)))
  assert(isPrivateKeyDisplayByCryptoName(mockData[1]!.cryptoName, toHex(mockData[1]!.privateKey)))
  assert(isPrivateKeyDisplayByCryptoName(mockData[2]!.cryptoName, toHex(mockData[2]!.privateKey)))
  assert(isPrivateKeyDisplayByCryptoName(mockData[3]!.cryptoName, toHex(mockData[3]!.privateKey)))
})

Deno.test("isPrimaryKey", () => {
  assert(isPrimaryKeyByCryptoName(mockData[0]!.cryptoName, mockData[0]!.primaryKey))
  assert(isPrimaryKeyByCryptoName(mockData[1]!.cryptoName, mockData[1]!.primaryKey))
  assert(isPrimaryKeyByCryptoName(mockData[2]!.cryptoName, mockData[2]!.primaryKey))
  assert(isPrimaryKeyByCryptoName(mockData[3]!.cryptoName, mockData[3]!.primaryKey))
})

Deno.test("isSignature", async () => {
  const hash = await messageToHash("Hello World")
  const signatureECDSA = await sign(mockData[0]!.cryptoName, hash, mockData[0]!.privateKey)
  const signatureEd25519 = await sign(mockData[2]!.cryptoName, hash, mockData[2]!.privateKey)
  const signatureSchnorr = await sign(mockData[3]!.cryptoName, hash, mockData[3]!.privateKey)

  assert(isSignatureByCryptoName(mockData[0]!.cryptoName, signatureECDSA))
  assert(isSignatureByCryptoName(mockData[2]!.cryptoName, signatureEd25519))
  assert(isSignatureByCryptoName(mockData[3]!.cryptoName, signatureSchnorr))
})

Deno.test("isSignatureDisplay", async () => {
  const hash = await messageToHash("Hello World")
  const signatureECDSA = await sign(mockData[0]!.cryptoName, hash, mockData[0]!.privateKey)
  const signatureEd25519 = await sign(mockData[2]!.cryptoName, hash, mockData[2]!.privateKey)
  const signatureSchnorr = await sign(mockData[3]!.cryptoName, hash, mockData[3]!.privateKey)

  assert(isSignatureDisplayByCryptoName(mockData[0]!.cryptoName, toHex(signatureECDSA)))
  assert(isSignatureDisplayByCryptoName(mockData[2]!.cryptoName, toHex(signatureEd25519)))
  assert(isSignatureDisplayByCryptoName(mockData[3]!.cryptoName, toHex(signatureSchnorr)))
})

Deno.test("displaySignature", async () => {
  const hash = await messageToHash("Hello World")
  const signature = await sign(mockData[0]!.cryptoName, hash, mockData[0]!.privateKey)
  const signatureDisplay = displaySignatureByCryptoName(mockData[0]!.cryptoName, signature)
  assertEquals(typeof signatureDisplay, "string")
})

Deno.test("sign, verify", async () => {

  // Hash the data
  const message = "Hello World"
  const alteredMessage = "Hello"
  const hash = await messageToHash(message)
  const alteredHash = await messageToHash(alteredMessage)

  // ECDSA
  const signatureECDSA = await sign(mockData[0]!.cryptoName, hash, mockData[0]!.privateKey)
  assert(await verify(mockData[0]!.cryptoName, hash, signatureECDSA, mockData[0]!.publicKey))
  assertFalse(await verify(mockData[0]!.cryptoName, alteredHash, signatureECDSA, mockData[0]!.publicKey))

  // Ed25519
  const signatureEd25519 = await sign(mockData[2]!.cryptoName, hash, mockData[2]!.privateKey)
  assert(await verify(mockData[2]!.cryptoName, hash, signatureEd25519, mockData[2]!.publicKey))
  assertFalse(await verify(mockData[2]!.cryptoName, alteredHash, signatureEd25519, mockData[2]!.publicKey))

  // Schnorr
  const signatureSchnorr = await sign(mockData[3]!.cryptoName, hash, mockData[3]!.privateKey)
  assert(await verify(mockData[3]!.cryptoName, hash, signatureSchnorr, mockData[3]!.publicKey))
  assertFalse(await verify(mockData[3]!.cryptoName, alteredHash, signatureSchnorr, mockData[3]!.publicKey))
})

Deno.test("generateKeyPair, keyPairFromPrivateKey", async () => {

  const keyPairEd25519 = await generateKeyPair("Ed25519")
  assertEquals(keyPairEd25519, keyPairFromPrivateKey("Ed25519", keyPairEd25519.privateKey))
  // assert a not implemented feature does not throw
  assert(generateKeyPair("Ed25519", 24))

  const keyPairECDSA = await generateKeyPair("ECDSA")
  assertEquals(keyPairECDSA, keyPairFromPrivateKey("ECDSA", keyPairECDSA.privateKey))

  const keyPairSchnorr = await generateKeyPair("Schnorr")
  assertEquals(keyPairSchnorr, keyPairFromPrivateKey("Schnorr", keyPairSchnorr.privateKey))
})

Deno.test("derivePublicKeyFromXPub", () => {
  const xPub = "xpub661MyMwAqRbcG3KogLjQyHe7WSiQQntqggS5KsSDXQdDS8vrBw4begtNxsp1V22CMqbHmk43o3kdXo7Xc8otuLeDPD7f5AbnQKYsoBdrDR5"
  const derivedPublicKey = derivePublicKeyFromXPub("Schnorr", xPub, 0)
  assert(isPublicKeyByCryptoName("Schnorr", derivedPublicKey))
  assertThrows(() => derivePublicKeyFromXPub("Schnorr", xPub, maxIndex + 1))
})
