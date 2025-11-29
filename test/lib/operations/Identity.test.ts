import { assert, assertFalse } from "@std/assert"
import { isIdentity, validateIdentity } from "../../../lib/operations/Identity.ts"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts";
import { createCreateOperation } from "../../../lib/operations/Operation.ts"
import { buildFromOperations } from "../../../lib/operations/Operations.ts"
import { displayPublicKey } from "../../../Crypto.ts"
import identity from "./identity.mock.json" with { type: "json" }

Deno.test("isIdentity", () => {
  assertFalse(isIdentity({}))
  const nameKey = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const identity = { 
    ...mockData[0], 
    publicKey: displayPublicKey(mockData[0].cryptoName, mockData[0].publicKey), 
    nameKey, 
    body: "Sample body", 
    tombstone: false, 
    operations: [],
    subKeys: [] 
  }
  assert(isIdentity(identity))
})

Deno.test("i", () => {
  assert(isIdentity(identity))
})


Deno.test("validateIdentity", async () => {
  const nameKey = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const createOperation = await createCreateOperation(nameKey)
  const identity = await buildFromOperations(
    [createOperation],
    nameKey
  )
  assert(await validateIdentity(identity))
})