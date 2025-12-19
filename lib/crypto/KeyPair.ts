import type { CryptoName } from "./CryptoNames.ts"
import { type Mnemonic, type MnemonicDisplay, displayMnemonic } from "./Mnemonic.ts"
import { type HexString, fromHex, toHex } from "../Hex.ts"

export type PublicKey = Uint8Array
export type PublicKeyDisplay = HexString
export type PrivateKey = Uint8Array
export type PrivateKeyDisplay = HexString
export type KeyPair = {
  cryptoName: CryptoName
  publicKey: PublicKey
  privateKey: PrivateKey
  mnemonic?: Mnemonic
}
export type KeyPairDisplay = KeyPair & {
  publicKeyDisplay: PublicKeyDisplay
  privateKeyDisplay: PrivateKeyDisplay
  mnemonicDisplay?: MnemonicDisplay
}

export const displayKey = toHex
export const fromKeyDisplay = fromHex

export const displayKeyPair = (keyPair: KeyPair): KeyPairDisplay => {
  const mnemonicDisplay = keyPair.mnemonic !== undefined ? displayMnemonic(keyPair.mnemonic) : undefined
  const publicKeyDisplay = displayKey(keyPair.publicKey)
  const privateKeyDisplay = displayKey(keyPair.privateKey)
  return {
    ...keyPair,
    publicKeyDisplay,
    privateKeyDisplay,
    mnemonicDisplay
  }
}
