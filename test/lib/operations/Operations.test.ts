import { assertEquals, assertThrows } from "@std/assert"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts"
import { createCreateOperation, createDeleteOperation, createDenounceOperation, createGrantOperation, createSetOperation, createVouchOperation } from "../../../lib/operations/Operation.ts"
import { buildIdentityFromOperations, buildOperationTree, flattenOperationTree } from "../../../lib/operations/Operations.ts"
import { createRevokeOperation } from "@vanice/types";

const primaryKey = mockData[0].primaryKey
const name = mockData[0].name
const nameKey = toNameKey(name, primaryKey)
const createOperation = await createCreateOperation(nameKey)
const setOperation = await createSetOperation(nameKey, createOperation.hash, "body")
const deleteOperation = await createDeleteOperation(nameKey, setOperation.hash)

Deno.test("buildOperationTree", async () => {

  assertThrows(() => { buildOperationTree([]) })
  assertThrows(() => { buildOperationTree([setOperation]) })
  const { tree } = buildOperationTree([createOperation, setOperation, deleteOperation])
  assertEquals(tree, [createOperation, [[setOperation, [[deleteOperation, []]]]]])

  const leftOverOperation = await createSetOperation(nameKey, "f".repeat(64), "leftover")
  const { leftOver } = buildOperationTree([createOperation, setOperation, deleteOperation, leftOverOperation])
  assertEquals(leftOver, [leftOverOperation])
})

Deno.test("buildOperationTree with conflicting operation", async () => {
  const conflictingSetOperation = await createSetOperation(nameKey, createOperation.hash, "conflict")
  const { tree } = buildOperationTree([createOperation, setOperation, deleteOperation, conflictingSetOperation])
  assertEquals(tree, [createOperation, [[setOperation, [[deleteOperation, []]]], [conflictingSetOperation, []], ]])
})

Deno.test("flattenTree", () => {
  const { tree } = buildOperationTree([createOperation, setOperation, deleteOperation])
  assertEquals(flattenOperationTree(tree), [createOperation, setOperation, deleteOperation])
})

Deno.test("buildIdentityFromOperations", async () => {
  const operations = [createOperation, setOperation, deleteOperation]
  const identity = await buildIdentityFromOperations(operations, nameKey)
  assertEquals(identity.primaryKey, primaryKey)
  assertEquals(identity.name, name)
  assertEquals(identity.body, "body")
  assertEquals(identity.tombstone, true)
  assertEquals(identity.operations, operations)
})

Deno.test("subKeys", async () => {
  const identityKey = mockData[1].primaryKey
  const identityKey2 = mockData[2].primaryKey
  const grantOperation = await createGrantOperation(nameKey, createOperation.hash, identityKey)
  const grantOperation2 = await createGrantOperation(nameKey, createOperation.hash, identityKey2)
  const operations = [createOperation, grantOperation, grantOperation2]
  const identity = await buildIdentityFromOperations(operations, nameKey)
  assertEquals(identity.subKeys, [identityKey, identityKey2])

  const revokeOperation = await createRevokeOperation(nameKey, grantOperation.hash)
  const operations2 = [createOperation, grantOperation, grantOperation2, revokeOperation]
  const identity2 = await buildIdentityFromOperations(operations2, nameKey)
  assertEquals(identity2.subKeys, [identityKey2])
})

Deno.test("referents", async () => {
  const identityKey = mockData[1].primaryKey
  //const identityKeyReferent = mockData[2].primaryKey
  const vouchOperation = await createVouchOperation(nameKey, createOperation.hash, identityKey)
  const operations = [createOperation, vouchOperation]
  const identity = await buildIdentityFromOperations(operations, nameKey)
  assertEquals(identity.referents, [identityKey])

  const denounceOperation = await createDenounceOperation(nameKey, vouchOperation.hash)
  const operations2 = [createOperation, vouchOperation, denounceOperation]
  const identity2 = await buildIdentityFromOperations(operations2, nameKey)
  assertEquals(identity2.referents, [])
})