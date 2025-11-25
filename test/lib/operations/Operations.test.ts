import { assertEquals, assertThrows } from "@std/assert"
import mockData from "../../data.mock.ts"
import { createCreateOperation, createDeleteOperation, createSetOperation } from "../../../lib/operations/Operation.ts"
import { buildFromOperations, buildOperationTree, flattenOperationTree } from "../../../lib/operations/Operations.ts"

const primaryKey = mockData[0].primaryKey
const name = mockData[0].name
const createOperation = await createCreateOperation(primaryKey, name)
const setOperation = await createSetOperation(primaryKey, name, createOperation.hash, "body")
const deleteOperation = await createDeleteOperation(primaryKey, name, setOperation.hash)

Deno.test("buildOperationTree", async () => {

  assertThrows(() => { buildOperationTree([]) })
  assertThrows(() => { buildOperationTree([setOperation]) })
  const { tree } = buildOperationTree([createOperation, setOperation, deleteOperation])
  assertEquals(tree, [createOperation, [[setOperation, [[deleteOperation, []]]]]])

  const leftOverOperation = await createSetOperation(primaryKey, name, "f".repeat(64), "leftover")
  const { leftOver } = buildOperationTree([createOperation, setOperation, deleteOperation, leftOverOperation])
  assertEquals(leftOver, [leftOverOperation])
})

Deno.test("buildOperationTree with conflicting operation", async () => {
  const conflictingSetOperation = await createSetOperation(primaryKey, name, createOperation.hash, "conflict")
  const { tree } = buildOperationTree([createOperation, setOperation, deleteOperation, conflictingSetOperation])
  assertEquals(tree, [createOperation, [[setOperation, [[deleteOperation, []]]], [conflictingSetOperation, []], ]])
})

Deno.test("flattenTree", () => {
  const { tree } = buildOperationTree([createOperation, setOperation, deleteOperation])
  assertEquals(flattenOperationTree(tree), [createOperation, setOperation, deleteOperation])
})

Deno.test("buildFromOperations", async () => {
  const operations = [createOperation, setOperation, deleteOperation]
  const identity = await buildFromOperations(operations, primaryKey, name)
  assertEquals(identity.primaryKey, primaryKey)
  assertEquals(identity.name, name)
  assertEquals(identity.body, "body")
  assertEquals(identity.tombstone, true)
  assertEquals(identity.operations, operations)
})
