import { wordlist } from "@scure/bip39/wordlists/english.js"
import { generateMnemonic as generateMnemonicBip39 } from "@scure/bip39"
import isString from "../utils/isString.ts"
import isArray from "../utils/isArray.ts"

export type MnemonicWord = string
export type Mnemonic = MnemonicWord[]
export type MnemonicPassphrase = string
export type MnemonicString = string

const lengths = [12, 15, 18, 21, 24]
export type MnemonicLength = typeof lengths[number]

export const isMnemonic = (value: unknown): value is Mnemonic => {
  return isArray(value) && lengths.includes(value.length) && value.every(word => isString(word))
}

export const toMnemonicString = (mnemonic: Mnemonic): MnemonicString => {
  return mnemonic.join(" ")
}

export const generateMnemonic = (length: MnemonicLength = 12): Mnemonic => {
  const strength = (length / 3) * 32
  const mnemonicString = generateMnemonicBip39(wordlist, strength)
  return mnemonicString.split(" ")
}