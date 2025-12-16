import { HDKey } from "@scure/bip32"
import { mnemonicToSeedSync } from "@scure/bip39"
import { type Mnemonic, type MnemonicPassphrase, toMnemonicDisplay } from "./Mnemonic.ts"
import isString from "../utils/isString.ts"

export type XPub = string 

// max index for BIP32 non-hardened keys
export const maxIndex = 2 ** 31 - 1 // 2_147_483_647

export const isXPub = (value: unknown): value is XPub => {
  return isString(value) && value.startsWith("xpub") && value.length === 111
}
export const generateXPub = (mnemonic: Mnemonic, passPhrase?: MnemonicPassphrase): XPub => {
  const mnemonicString = toMnemonicDisplay(mnemonic)
  const seed = mnemonicToSeedSync(mnemonicString, passPhrase)
  const hdkey = HDKey.fromMasterSeed(seed)
  return hdkey.publicExtendedKey
}

