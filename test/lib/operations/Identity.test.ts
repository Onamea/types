import { assert, assertFalse } from "@std/assert"
import { isIdentity, isItem, validateIdentity } from "../../../lib/operations/Identity.ts"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts";
import { createCreateOperation } from "../../../lib/operations/Operation.ts"
import { buildIdentityFromOperations } from "../../../lib/operations/Operations.ts"
import { displayPublicKeyByCryptoName } from "../../../Crypto.ts"
import identity from "./identity.mock.json" with { type: "json" }

Deno.test("isItem", async () => {
  assertFalse(isItem({}))
  const createOperation = await createCreateOperation("123")
  assert(isItem({ 
    id: "123",
    body: "text",
    tombstone: false,
    operations: [createOperation]
  }))
})

Deno.test("isIdentity", () => {
  assertFalse(isIdentity({}))
  const id = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const identity = { 
    ...mockData[0], 
    publicKey: displayPublicKeyByCryptoName(mockData[0].cryptoName, mockData[0].publicKey), 
    id, 
    body: "Sample body", 
    tombstone: false, 
    operations: [],
    subKeys: [] 
  }
  assert(isIdentity(identity))
})

Deno.test("isIdentity mock data", () => {
  assert(isIdentity(identity))
})

Deno.test("validateIdentity", async () => {
  const id = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const createOperation = await createCreateOperation(id)
  const identity = await buildIdentityFromOperations(
    [createOperation],
    id
  )
  assert(await validateIdentity(identity))
})