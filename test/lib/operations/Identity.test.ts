import { assert, assertFalse } from "@std/assert"
import { isIdentity, validateIdentity } from "../../../lib/operations/Identity.ts"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts";
import { createCreateOperation } from "../../../lib/operations/Operation.ts"
import { buildFromOperations } from "../../../lib/operations/Operations.ts"

Deno.test("isIdentity", () => {
  assertFalse(isIdentity({}))
  const nameKey = toNameKey(mockData[0].name, mockData[0].primaryKey)
  const identity = { ...mockData[0], nameKey, body: "Sample body", tombstone: false, operations: [] }
  assert(isIdentity(identity))
})

Deno.test("validateIdentity", async () => {
  const createOperation = await createCreateOperation(mockData[0].primaryKey, mockData[0].name)
  const identity = await buildFromOperations(
    [createOperation],
    mockData[0].primaryKey,
    mockData[0].name
  )
  assert(await validateIdentity(identity))
})