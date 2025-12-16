import { assert, assertFalse } from "@std/assert"
import { isMnemonic, generateMnemonic, isMnemonicDisplay } from "../../../lib/crypto/Mnemonic.ts"

Deno.test("isMnemonic", () => {
  const mnemonic12 = generateMnemonic(12)
  const mnemonic24 = generateMnemonic(24)

  assert(isMnemonic(mnemonic12))
  assert(isMnemonic(mnemonic24))

  assertFalse(isMnemonic("this is not a mnemonic"))
  assertFalse(isMnemonic(["this", "is", "not", "a", "mnemonic"]))
})

Deno.test("isMnemonicDisplay", () => {
  const mnemonic12 = generateMnemonic(12)
  const mnemonic24 = generateMnemonic(24)

  const mnemonicString12 = mnemonic12.join(" ")
  const mnemonicString24 = mnemonic24.join(" ")

  assert(isMnemonicDisplay(mnemonicString12))
  assert(isMnemonicDisplay(mnemonicString24))

  assertFalse(isMnemonicDisplay("this is not a mnemonic"))
})