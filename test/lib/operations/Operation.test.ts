import { assertEquals } from "@std/assert"
import { createCreateOperation, createSetOperation, createDeleteOperation, hashOperation, parseOperation, toRawOperation } from "../../../lib/operations/Operation.ts"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts"

Deno.test("parseOperation", async () => {

  const primaryKey = mockData[0].primaryKey
  const name = mockData[0].name
  const id = toNameKey(name, primaryKey)
  const createOperation = await createCreateOperation(id)
  const rawCreateOperation = toRawOperation(createOperation) 
  const parsedCreateOperation = await parseOperation(rawCreateOperation)
  assertEquals(parsedCreateOperation, { id, hash: createOperation.hash, type: "CREATE" })

  const previousHash = await hashOperation(rawCreateOperation)
  const setOperation = await createSetOperation(id, previousHash, "body\nline2")
  const rawSetOperation = toRawOperation(setOperation)
  const parsedSetOperation = await parseOperation(rawSetOperation)
  assertEquals(parsedSetOperation, { id, hash: setOperation.hash, previousHash, type: "SET", body: "body\nline2" })

  const deleteOperation = await createDeleteOperation(id, setOperation.hash)
  const rawDeleteOperation = toRawOperation(deleteOperation)
  const parsedDeleteOperation = await parseOperation(rawDeleteOperation)
  assertEquals(parsedDeleteOperation, { id, hash: deleteOperation.hash, previousHash: setOperation.hash, type: "DELETE" })
})

Deno.test("parseOperation with OperationName as Name", async () => {
  const id = toNameKey("SET", "SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2")
  const parsedOperation = await parseOperation(id)
  assertEquals(parsedOperation, { id, hash: parsedOperation.hash, type: "CREATE" })
})
