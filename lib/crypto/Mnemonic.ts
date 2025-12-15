import { wordlist } from "@scure/bip39/wordlists/english.js"
import { generateMnemonic as generateMnemonicBip39, mnemonicToSeedSync } from "@scure/bip39"
import { HDKey } from "@scure/bip32"
import type { PrivateKey } from "./Crypto.ts"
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

export const isMnemonicString = (value: unknown): value is MnemonicString => {
  if (isString(value) === false) return false
  try {
    fromMnemonicString(value)
    return true
  } catch {
    return false
  }
}

export const toMnemonicString = (mnemonic: Mnemonic): MnemonicString => {
  return mnemonic.join(" ")
}

export const fromMnemonicString = (mnemonicString: MnemonicString): Mnemonic => {
  const mnemonic = mnemonicString.split(" ")
  if (isMnemonic(mnemonic) === false) throw new Error("Invalid MnemonicString")
  return mnemonic
}

export const generateMnemonic = (length: MnemonicLength = 12): Mnemonic => {
  const strength = (length / 3) * 32
  const mnemonicString = generateMnemonicBip39(wordlist, strength)
  return mnemonicString.split(" ")
}

export const mnemonicToPrivateKey = (mnemonic: Mnemonic): PrivateKey => {
  const mnemonicString = toMnemonicString(mnemonic)
  const seed = mnemonicToSeedSync(mnemonicString)
  const hdkey = HDKey.fromMasterSeed(seed)
  const privateKey = hdkey.privateKey
  if (privateKey === null) throw new Error("Failed to derive private key")
  return privateKey
}