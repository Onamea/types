import { assert, assertFalse } from "@std/assert"
import { isIdentity, isIdentityWithMessages, isItem, validateIdentity } from "../../../lib/operations/Identity.ts"
import mockData from "../../data.mock.ts"
import { toNameKey } from "../../../NameKey.ts";
import { createCreateOperation } from "../../../lib/operations/Operation.ts"
import { buildIdentityFromOperations } from "../../../lib/operations/Operations.ts"
import { displayPublicKeyByCryptoName } from "../../../Crypto.ts"
import identityMock from "./identity.mock.json" with { type: "json" }
import { isIdentifier } from "@vanice/types";

Deno.test("isItem", async () => {
  assertFalse(isItem({}))
  const createOperation = await createCreateOperation("123")
  assert(isItem({ 
    id: "123",
    body: "text",
    tombstone: false,
    operations: [createOperation]
  }))
})

Deno.test("isIdentifier", () => {
  assert(isIdentifier("Alice⏰⚡️💪"))
  assert(isIdentifier("Ab@5M46V7KKKGT8H3DPBRG7SB9Q19YRWPD6XRWWV3GGYPNUD71MK02"))
})

Deno.test("isIdentity, isIdentityWithMessages", () => {
  assertFalse(isIdentity({}))
  const id = toNameKey(mockData[0]!.name, mockData[0]!.primaryKey)
  const identity = { 
    ...mockData[0]!, 
    publicKey: mockData[0]!.publicKey, 
    publicKeyDisplay: displayPublicKeyByCryptoName(mockData[0]!.cryptoName, mockData[0]!.publicKey), 
    id, 
    body: "Sample body", 
    tombstone: false, 
    operations: [],
    subKeys: [] 
  }
  assert(isIdentity(identity))
  assertFalse(isIdentityWithMessages(identity))
  const identityWithMessages = {
    ...identity,
    messages: []
  }
  assert(isIdentityWithMessages(identityWithMessages))
})

Deno.test("isIdentity mock data", () => {
  const identity = {
    ...identityMock,
    publicKey: new Uint8Array(identityMock.publicKey)
  }
  assert(isIdentity(identity))
})

Deno.test("validateIdentity", async () => {
  const id = toNameKey(mockData[0]!.name, mockData[0]!.primaryKey)
  const createOperation = await createCreateOperation(id)
  const identity = await buildIdentityFromOperations(
    [createOperation],
    id
  )
  assert(await validateIdentity(identity))
})