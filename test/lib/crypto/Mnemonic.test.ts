import { assert, assertEquals, assertFalse } from "@std/assert"
import { isMnemonic, generateMnemonic, isMnemonicDisplay, fromMnemonicDisplayWithPassphrase, isMnemonicDisplayWithPassphrase } from "../../../lib/crypto/Mnemonic.ts"
import { displayMnemonic } from "../../../Crypto.ts";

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

Deno.test("fromMnemonicDisplayWithPassphrase", () => {
  const mnemonic = generateMnemonic(12)
  const passphrase = "passphrase"
  const mnemonicDisplayWithPassphrase = `${ displayMnemonic(mnemonic) } ${ passphrase }`
  const [mnemonicFromDisplay, passphraseFromDisplay] = fromMnemonicDisplayWithPassphrase(mnemonicDisplayWithPassphrase)

  assertEquals(mnemonicFromDisplay, mnemonic)
  assertEquals(passphraseFromDisplay, passphrase)
})

Deno.test("fromMnemonicDisplayWithPassphrase where passphrase has spaces", () => {
  const mnemonic = generateMnemonic(15)
  const passphrase = "passphrase with spaces"
  const mnemonicDisplayWithPassphrase = `${ displayMnemonic(mnemonic) } ${ passphrase }`
  const [mnemonicFromDisplay, passphraseFromDisplay] = fromMnemonicDisplayWithPassphrase(mnemonicDisplayWithPassphrase)

  assertEquals(mnemonicFromDisplay, mnemonic)
  assertEquals(passphraseFromDisplay, passphrase)
})

Deno.test("isMnemonicDisplayWithPassphrase", () => {
  const mnemonic = generateMnemonic(12)
  const passphrase = "passphrase"
  const mnemonicDisplayWithPassphrase = `${ displayMnemonic(mnemonic) } ${ passphrase }`

  assert(isMnemonicDisplayWithPassphrase(mnemonicDisplayWithPassphrase))
  assertFalse(isMnemonicDisplayWithPassphrase("this is not a mnemonic with passphrase"))
})

Deno.test("fromMnemonicDisplayWithPassphrase where passphrase is undefined", () => {
  const mnemonic = generateMnemonic(21)
  const mnemonicDisplay = displayMnemonic(mnemonic)
  const [mnemonicFromDisplay, passphraseFromDisplay] = fromMnemonicDisplayWithPassphrase(mnemonicDisplay)

  assertEquals(mnemonicFromDisplay, mnemonic)
  assertEquals(passphraseFromDisplay, undefined)
})
