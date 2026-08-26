import { assert, assertFalse, assertEquals } from "@std/assert"
import { isPrimaryKey, primaryKeyToPublicKey, publicKeyToPrimaryKey } from "../PrimaryKey.ts"
import mockData from "./data.mock.ts"
import { displayPublicKey } from "../Crypto.ts";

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
  assertEquals(primaryKeyToPublicKey(mockData[0]!.primaryKey), [mockData[0]!.cryptoName, mockData[0]!.publicKey, displayPublicKey(mockData[0]!.publicKey)])
  assertEquals(primaryKeyToPublicKey(mockData[1]!.primaryKey), [mockData[1]!.cryptoName, mockData[1]!.publicKey, displayPublicKey(mockData[1]!.publicKey)])
  assertEquals(primaryKeyToPublicKey(mockData[2]!.primaryKey), [mockData[2]!.cryptoName, mockData[2]!.publicKey, displayPublicKey(mockData[2]!.publicKey)])
  assertEquals(primaryKeyToPublicKey(mockData[3]!.primaryKey), [mockData[3]!.cryptoName, mockData[3]!.publicKey, displayPublicKey(mockData[3]!.publicKey)])
})

Deno.test("primaryKeyToPublicKey, publicKeyToPrimaryKey", () => {
  
  assertEquals(
    mockData[0]!.primaryKey,
    publicKeyToPrimaryKey(mockData[0]!.cryptoName, primaryKeyToPublicKey(mockData[0]!.primaryKey)[1])
  )

  assertEquals(
    mockData[1]!.primaryKey,
    publicKeyToPrimaryKey(mockData[1]!.cryptoName, primaryKeyToPublicKey(mockData[1]!.primaryKey)[1])
  )

  assertEquals(
    mockData[2]!.primaryKey,
    publicKeyToPrimaryKey(mockData[2]!.cryptoName, primaryKeyToPublicKey(mockData[2]!.primaryKey)[1])
  )

  assertEquals(
    mockData[3]!.primaryKey,
    publicKeyToPrimaryKey(mockData[3]!.cryptoName, primaryKeyToPublicKey(mockData[3]!.primaryKey)[1])
  )
})
