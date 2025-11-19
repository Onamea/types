import { HDKey } from "@scure/bip32"
import { mnemonicToSeedSync } from "@scure/bip39"
import { type Mnemonic, type MnemonicPassphrase, toMnemonicString } from "./Mnemonic.ts"
import isString from "../utils/isString.ts"

export type XPub = string 

export const isXPub = (value: unknown): value is XPub => {
  return isString(value) && value.startsWith("xpub") && value.length === 111
}
export const generateXPub = (mnemonic: Mnemonic, passPhrase?: MnemonicPassphrase): XPub => {
  const mnemonicString = toMnemonicString(mnemonic)
  const seed = mnemonicToSeedSync(mnemonicString, passPhrase)
  const hdkey = HDKey.fromMasterSeed(seed)
  return hdkey.publicExtendedKey
}

