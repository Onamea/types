import { assert, assertEquals } from "@std/assert"
import { createCreateOperation, createSetOperation, createDeleteOperation, hashOperation, parseOperation, toRawOperation, signOperation, verifyOperation } from "../../../lib/operations/Operation.ts"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts"

Deno.test("parseOperation", async () => {

  const primaryKey = mockData[0].primaryKey
  const name = mockData[0].name
  const createOperation = await createCreateOperation(primaryKey, name)
  const rawCreateOperation = toRawOperation(createOperation) 
  const parsedCreateOperation = await parseOperation(rawCreateOperation)
  const id = toNameKey(name, primaryKey)
  assertEquals(parsedCreateOperation, { id, hash: createOperation.hash, primaryKey, name, type: "CREATE" })

  const previousHash = await hashOperation(rawCreateOperation)
  const setOperation = await createSetOperation(primaryKey, name, previousHash, "body\nline2")
  const rawSetOperation = toRawOperation(setOperation)
  const parsedSetOperation = await parseOperation(rawSetOperation)
  assertEquals(parsedSetOperation, { id, hash: setOperation.hash, primaryKey, name, previousHash, type: "SET", body: "body\nline2" })

  const deleteOperation = await createDeleteOperation(primaryKey, name, setOperation.hash)
  const rawDeleteOperation = toRawOperation(deleteOperation)
  const parsedDeleteOperation = await parseOperation(rawDeleteOperation)
  assertEquals(parsedDeleteOperation, { id, hash: deleteOperation.hash, primaryKey, name, previousHash: setOperation.hash, type: "DELETE" })
})

Deno.test("parseOperation with OperationName as Name", async () => {
  const id = toNameKey("SET", "SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2")
  const parsedOperation = await parseOperation(id)
  assertEquals(parsedOperation, { id, hash: parsedOperation.hash, primaryKey: "SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2", name: "SET", type: "CREATE" })
})

Deno.test("signOperation, verifyOperation", async () => {
  const primaryKey = mockData[3].primaryKey
  const name = mockData[3].name
  const createOperation = await createCreateOperation(primaryKey, name)
  assert(await verifyOperation(await signOperation(createOperation, mockData[3].privateKey)))
})