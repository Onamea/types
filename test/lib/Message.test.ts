import { assertEquals } from "@std/assert";
import { createCreateMessage, createSetMessage, createTombstoneMessage, hashMessage, parseMessage, toRawMessage } from "../../lib/Message.ts"
import mockData from "../data.mock.ts"

Deno.test("parseMessage", async () => {

  const primaryKey = mockData[0].primaryKey
  const name = mockData[0].name
  const createMessage = createCreateMessage(primaryKey, name)
  const rawCreateMessage = toRawMessage(createMessage) 
  const parsedCreateMessage = parseMessage(rawCreateMessage)
  assertEquals(parsedCreateMessage, { primaryKey, name, type: "CREATE" })

  const previousHash = await hashMessage(rawCreateMessage)
  const setMessage = createSetMessage(primaryKey, name, previousHash, "body\nline2")
  const rawSetMessage = toRawMessage(setMessage)
  const parsedSetMessage = parseMessage(rawSetMessage)
  assertEquals(parsedSetMessage, { primaryKey, name, previousHash, type: "SET", body: "body\nline2" })

  const tombstoneMessage = createTombstoneMessage(primaryKey, name, previousHash)
  const rawTombstoneMessage = toRawMessage(tombstoneMessage)
  const parsedTombstoneMessage = parseMessage(rawTombstoneMessage)
  assertEquals(parsedTombstoneMessage, { primaryKey, name, previousHash, type: "TOMBSTONE" })

  const parsedMessage = parseMessage("SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2\nSET")
  assertEquals(parsedMessage, { primaryKey: "SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2", name: "SET", type: "CREATE" })
})