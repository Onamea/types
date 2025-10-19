import { assertEquals, assertThrows } from "@std/assert"
import mockData from "../../data.mock.ts"
import { createCreateOperation, createDeleteOperation, createSetOperation } from "../../../lib/operations/Operation.ts"
import { buildFromOperations, buildOperationTree, flattenOperationTree } from "../../../lib/operations/Operations.ts"

const primaryKey = mockData[0].primaryKey
const name = mockData[0].name
const createOperation = await createCreateOperation(primaryKey, name)
const setOperation = await createSetOperation(primaryKey, name, createOperation.hash, "body")
const deleteOperation = await createDeleteOperation(primaryKey, name, setOperation.hash)
const operations = [createOperation, setOperation, deleteOperation]
const tree = buildOperationTree(operations)

Deno.test("buildOperationTree", async () => {
  assertThrows(() => { buildOperationTree([]) })
  assertThrows(() => { buildOperationTree([setOperation]) })
  assertEquals(tree, [[createOperation, [setOperation, [deleteOperation, []]]], []])
  const leftOverOperation = await createSetOperation(primaryKey, name, "f".repeat(64), "leftover")
  assertEquals(buildOperationTree([createOperation, setOperation, deleteOperation, leftOverOperation])[1], [leftOverOperation])
})

Deno.test("flattenTree", () => {
  assertEquals(flattenOperationTree(tree[0]), [createOperation, setOperation, deleteOperation])
})

Deno.test("buildFromOperations", async () => {
  const identity = await buildFromOperations(operations, primaryKey, name)
  assertEquals(identity.primaryKey, primaryKey)
  assertEquals(identity.name, name)
  assertEquals(identity.body, "body")
  assertEquals(identity.tombstone, true)
  assertEquals(identity.operations, operations)
})
