import { assert, assertFalse } from "@std/assert"
import { bytesToHash, isHash, messageToHash, stringToHash } from "../../lib/Hash.ts"

Deno.test("isHash", () => {
  assertFalse(isHash(undefined))
  assertFalse(isHash(""))
  assertFalse(isHash("Not a Hash"))
  assertFalse(isHash("af"))
  assertFalse(isHash("AF120123FF669987BC54320000117890AF120123FF669987BC54320000117890"))
  assert(isHash("af120123ff669987bc54320000117890af120123ff669987bc54320000117890"))
})

Deno.test("messageToHash", async () => {
  assert(isHash(await messageToHash("message")))
})

Deno.test("bytesToHash and stringToHash", async () => {
  const expectedHash = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
  const bytes = Uint8Array.of(0, 0x61, 0x62, 0x63, 0).subarray(1, 4)
  const arrayBuffer = Uint8Array.of(0x61, 0x62, 0x63).buffer

  assert(await bytesToHash(bytes) === expectedHash)
  assert(await bytesToHash(arrayBuffer) === expectedHash)
  assert(await stringToHash("abc") === expectedHash)
  assert(await messageToHash("abc") === await stringToHash("abc"))
})
