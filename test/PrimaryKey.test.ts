import { assert, assertFalse, assertEquals } from "@std/assert"
import { isPrimaryKey, primaryKeyToFingerprint, primaryKeyToPublicKey, publicKeyToPrimaryKey, fingerprintBelongsToPrimaryKey } from "../PrimaryKey.ts"
import mockData from "./data.mock.ts"

Deno.test("isPrimaryKey", () => {

  // Valid primary key (53 characters)
  assert(isPrimaryKey("VAN1C2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031"))
  assert(isPrimaryKey(mockData[0]!.primaryKey))
  assert(isPrimaryKey(mockData[1]!.primaryKey))
  
  // Invalid cases
  assertFalse(isPrimaryKey(null))
  assertFalse(isPrimaryKey(""))
  assertFalse(isPrimaryKey("M1K"))
  assertFalse(isPrimaryKey("VAN1C2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N501")) // No Flag
  assertFalse(isPrimaryKey("VAN1C2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5041")) // Invalid Flag
  assertFalse(isPrimaryKey("VAN1C2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5034")) // Invalid CryptoIndex
  assertFalse(isPrimaryKey("VAN1C2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031A")) // One character too long
})

Deno.test("primaryKeyToPublicKey", () => {
  assertEquals(primaryKeyToPublicKey(mockData[0]!.primaryKey), mockData[0]!.publicKey)
  assertEquals(primaryKeyToPublicKey(mockData[1]!.primaryKey), mockData[1]!.publicKey)
  assertEquals(primaryKeyToPublicKey(mockData[2]!.primaryKey), mockData[2]!.publicKey)
  assertEquals(primaryKeyToPublicKey(mockData[3]!.primaryKey), mockData[3]!.publicKey)
})

Deno.test("primaryKeyToPublicKey, publicKeyToPrimaryKey", () => {
  
  assertEquals(
    mockData[0]!.primaryKey,
    publicKeyToPrimaryKey(mockData[0]!.cryptoName, primaryKeyToPublicKey(mockData[0]!.primaryKey))
  )

  assertEquals(
    mockData[1]!.primaryKey,
    publicKeyToPrimaryKey(mockData[1]!.cryptoName, primaryKeyToPublicKey(mockData[1]!.primaryKey))
  )

  assertEquals(
    mockData[2]!.primaryKey,
    publicKeyToPrimaryKey(mockData[2]!.cryptoName, primaryKeyToPublicKey(mockData[2]!.primaryKey))
  )

  assertEquals(
    mockData[3]!.primaryKey,
    publicKeyToPrimaryKey(mockData[3]!.cryptoName, primaryKeyToPublicKey(mockData[3]!.primaryKey))
  )
})

Deno.test("primaryKeyToFingerprint", async () => {

  const primaryKey = mockData[0]!.primaryKey
  const fingerprint = await primaryKeyToFingerprint(primaryKey)
  assertEquals(fingerprint, mockData[0]!.fingerprint)

  const primaryKey1 = mockData[1]!.primaryKey
  const fingerprint1 = await primaryKeyToFingerprint(primaryKey1)
  assertEquals(fingerprint1, mockData[1]!.fingerprint)

  const primaryKey2 = mockData[2]!.primaryKey
  const fingerprint2 = await primaryKeyToFingerprint(primaryKey2)
  assertEquals(fingerprint2, mockData[2]!.fingerprint)

  const primaryKey3 = mockData[3]!.primaryKey
  const fingerprint3 = await primaryKeyToFingerprint(primaryKey3)
  assertEquals(fingerprint3, mockData[3]!.fingerprint)
})

Deno.test("fingerprintBelongsToPrimaryKey", async () => {
  assert(await fingerprintBelongsToPrimaryKey(mockData[0]!.primaryKey, mockData[0]!.fingerprint))
  assert(await fingerprintBelongsToPrimaryKey(mockData[1]!.primaryKey, mockData[1]!.fingerprint))
  assert(await fingerprintBelongsToPrimaryKey(mockData[2]!.primaryKey, mockData[2]!.fingerprint))
  assert(await fingerprintBelongsToPrimaryKey(mockData[3]!.primaryKey, mockData[3]!.fingerprint))
  assertFalse(await fingerprintBelongsToPrimaryKey(mockData[0]!.primaryKey, mockData[1]!.fingerprint))
})

Deno.test("primaryKeyToFingerprint, fingerprintBelongsToPrimaryKey", async () => {
  const primaryKey = mockData[0]!.primaryKey
  assert(await fingerprintBelongsToPrimaryKey(primaryKey, await primaryKeyToFingerprint(primaryKey)))
})

