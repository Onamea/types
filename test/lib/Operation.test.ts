import { assertEquals } from "@std/assert"
import { createCreateOperation, createSetOperation, createDeleteOperation, hashOperation, parseOperation, toRawOperation } from "../../lib/Operation.ts"
import mockData from "../data.mock.ts"

Deno.test("parseOperation", async () => {

  const primaryKey = mockData[0].primaryKey
  const name = mockData[0].name
  const createOperation = await createCreateOperation(primaryKey, name)
  const rawCreateOperation = toRawOperation(createOperation) 
  const parsedCreateOperation = await parseOperation(rawCreateOperation)
  assertEquals(parsedCreateOperation, { hash: createOperation.hash, primaryKey, name, type: "CREATE" })

  const previousHash = await hashOperation(rawCreateOperation)
  const setOperation = await createSetOperation(primaryKey, name, previousHash, "body\nline2")
  const rawSetOperation = toRawOperation(setOperation)
  const parsedSetOperation = await parseOperation(rawSetOperation)
  assertEquals(parsedSetOperation, { hash: setOperation.hash, primaryKey, name, previousHash, type: "SET", body: "body\nline2" })

  const deleteOperation = await createDeleteOperation(primaryKey, name, setOperation.hash)
  const rawDeleteOperation = toRawOperation(deleteOperation)
  const parsedDeleteOperation = await parseOperation(rawDeleteOperation)
  assertEquals(parsedDeleteOperation, { hash: deleteOperation.hash, primaryKey, name, previousHash: setOperation.hash, type: "DELETE" })

  const parsedOperation = await parseOperation("SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2\nSET")
  assertEquals(parsedOperation, { hash: parsedOperation.hash, primaryKey: "SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2", name: "SET", type: "CREATE" })
})