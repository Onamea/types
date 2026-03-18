import { wordlist } from "@scure/bip39/wordlists/english.js"
import { generateMnemonic as generateMnemonicBip39, mnemonicToSeedSync } from "@scure/bip39"
import { HDKey } from "@scure/bip32"
import type { PrivateKey } from "./KeyPair.ts"
import isString, { isNonEmptyString } from "../utils/isString.ts"
import isArray from "../utils/isArray.ts"
import type { Flavor } from "../utils/Flavor.ts"

export type MnemonicWord = Flavor<string, "MnemonicWord">
export type Mnemonic = Flavor<MnemonicWord[], "Mnemonic">
export type MnemonicPassphrase = Flavor<string, "MnemonicPassphrase">
export type MnemonicDisplay = Flavor<string, "MnemonicDisplay">

const lengths = [12, 15, 18, 21, 24]
export type MnemonicLength = typeof lengths[number]

export const isMnemonic = (value: unknown): value is Mnemonic => {
  return isArray(value) && lengths.includes(value.length) && value.every(word => isString(word))
}

export const isMnemonicDisplay = (value: unknown): value is MnemonicDisplay => {
  if (isString(value) === false) return false
  try {
    fromMnemonicDisplay(value)
    return true
  } catch {
    return false
  }
}

export const displayMnemonic = (mnemonic: Mnemonic): MnemonicDisplay => {
  return mnemonic.join(" ")
}

export const fromMnemonicDisplay = (mnemonicString: MnemonicDisplay): Mnemonic => {
  const mnemonic = mnemonicString.split(" ")
  if (isMnemonic(mnemonic) === false) throw new Error("Invalid MnemonicDisplay")
  return mnemonic
}

export const isMnemonicPassphrase = (value: unknown): value is MnemonicPassphrase => {
  return isNonEmptyString(value, true)
}

export const generateMnemonic = (length: MnemonicLength = 12): Mnemonic => {
  const strength = (length / 3) * 32
  const mnemonicString = generateMnemonicBip39(wordlist, strength)
  return mnemonicString.split(" ")
}

export const mnemonicToPrivateKey = (mnemonic: Mnemonic, passphrase?: MnemonicPassphrase): PrivateKey => {
  const mnemonicString = displayMnemonic(mnemonic)
  const seed = mnemonicToSeedSync(mnemonicString, passphrase)
  const hdkey = HDKey.fromMasterSeed(seed)
  const privateKey = hdkey.privateKey
  if (privateKey === null) throw new Error("Failed to derive private key")
  return privateKey
}
