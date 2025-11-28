import { assert } from "@std/assert"
import mockData from "../../data.mock.ts"
import { createCreateOperation } from "../../../lib/operations/Operation.ts"
import { toRawOperation } from "../../../lib/operations/RawOperation.ts"
import { signMessage, verifyMessage } from "../../../lib/operations/Message.ts"
import { toNameKey } from "../../../NameKey.ts"

Deno.test("sign, verify", async () => {
  const primaryKey = mockData[3].primaryKey
  const name = mockData[3].name
  const id = toNameKey(name, primaryKey)
  const createOperation = await createCreateOperation(id)
  const unsignedMessage = {
    raw: toRawOperation(createOperation)
  }
  const keyPair = {
    cryptoName: mockData[3].cryptoName,
    publicKey: mockData[3].publicKey,
    privateKey: mockData[3].privateKey
  }
  assert(await verifyMessage(await signMessage(unsignedMessage, keyPair)))
  assert(await verifyMessage(await signMessage(unsignedMessage, keyPair, Date.now())))
  assert(await verifyMessage(await signMessage(unsignedMessage, keyPair, (new Date()).toISOString())))
})