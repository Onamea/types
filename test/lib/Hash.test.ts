import { assert, assertFalse } from "@std/assert"
import { createHash, isHash } from "../../lib/Hash.ts"

Deno.test("isHash", () => {
  assertFalse(isHash(undefined))
  assertFalse(isHash(""))
  assertFalse(isHash("Not a Hash"))
  assertFalse(isHash("af"))
  assertFalse(isHash("AF120123FF669987BC54320000117890AF120123FF669987BC54320000117890"))
  assert(isHash("af120123ff669987bc54320000117890af120123ff669987bc54320000117890"))
})

Deno.test("createHash", async () => {
  assert(isHash(await createHash("message")))
})