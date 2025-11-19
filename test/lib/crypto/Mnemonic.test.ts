import { assert, assertFalse } from "@std/assert"
import { isMnemonic, generateMnemonic } from "../../../lib/crypto/Mnemonic.ts"

Deno.test("isMnemonic", () => {
  const mnemonic12 = generateMnemonic(12)
  const mnemonic24 = generateMnemonic(24)

  assert(isMnemonic(mnemonic12))
  assert(isMnemonic(mnemonic24))

  assertFalse(isMnemonic("this is not a mnemonic"))
  assertFalse(isMnemonic(["this", "is", "not", "a", "mnemonic"]))
})