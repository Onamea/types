import { assert, assertFalse } from "@std/assert"
import { isMnemonic, generateMnemonic, isMnemonicString } from "../../../lib/crypto/Mnemonic.ts"

Deno.test("isMnemonic", () => {
  const mnemonic12 = generateMnemonic(12)
  const mnemonic24 = generateMnemonic(24)

  assert(isMnemonic(mnemonic12))
  assert(isMnemonic(mnemonic24))

  assertFalse(isMnemonic("this is not a mnemonic"))
  assertFalse(isMnemonic(["this", "is", "not", "a", "mnemonic"]))
})

Deno.test("isMnemonicString", () => {
  const mnemonic12 = generateMnemonic(12)
  const mnemonic24 = generateMnemonic(24)

  const mnemonicString12 = mnemonic12.join(" ")
  const mnemonicString24 = mnemonic24.join(" ")

  assert(isMnemonicString(mnemonicString12))
  assert(isMnemonicString(mnemonicString24))

  assertFalse(isMnemonicString("this is not a mnemonic"))
})