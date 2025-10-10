import { assertEquals } from "@std/assert";
import { createCreateMessage, createSetMessage, createTombstoneMessage, hashMessage, parseMessage } from "../../lib/Message.ts"
import mockData from "../data.mock.ts"

Deno.test("parseMessage", async () => {
  const createMessage = createCreateMessage(mockData[0].primaryKey, mockData[0].name)
  const parsedCreateMessage = parseMessage(createMessage)
  assertEquals(parsedCreateMessage, { primaryKey: mockData[0].primaryKey, name: mockData[0].name })

  const hash = await hashMessage(createMessage)
  const setMessage = createSetMessage(hash, "content\nline2")
  const parsedSetMessage = parseMessage(setMessage)
  assertEquals(parsedSetMessage, { hash, type: "SET", content: "content\nline2" })

  const tombstoneMessage = createTombstoneMessage(hash)
  const parsedTombstoneMessage = parseMessage(tombstoneMessage)
  assertEquals(parsedTombstoneMessage, { hash, type: "TOMBSTONE" })

  const parsedMessage = parseMessage("SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2\nSET")
  assertEquals(parsedMessage, { primaryKey: "SETJUM8STCHCESH00BSPUN293PAV70U5DG63G2KQMTH5XMH9UX5G2", name: "SET" })
})