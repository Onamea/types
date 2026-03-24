import type { CryptoName } from "./CryptoNames.ts"
import { type Mnemonic, type MnemonicDisplay, type MnemonicDisplayWithPassphrase, type MnemonicPassphrase, displayMnemonic, displayMnemonicWithPassphrase } from "./Mnemonic.ts"
import { type HexString, fromHex, toHex } from "../Hex.ts"
import type { Flavor } from "../utils/Flavor.ts"

export type PublicKey = Flavor<Uint8Array, "PublicKey">
export type PublicKeyDisplay = Flavor<HexString, "PublicKeyDisplay">
export type PrivateKey = Flavor<Uint8Array, "PrivateKey">
export type PrivateKeyDisplay = Flavor<HexString, "PrivateKeyDisplay">
export type KeyPair = {
  cryptoName: CryptoName
  publicKey: PublicKey
  privateKey: PrivateKey
  mnemonic?: Mnemonic
  mnemonicPassphrase?: MnemonicPassphrase
}
export type KeyPairDisplay = KeyPair & {
  publicKeyDisplay: PublicKeyDisplay
  privateKeyDisplay: PrivateKeyDisplay
  mnemonicDisplay?: MnemonicDisplay
  mnemonicDisplayWithPassphrase?: MnemonicDisplayWithPassphrase
}

export const displayPublicKey = (publicKey: PublicKey): PublicKeyDisplay => {
  return toHex(publicKey) as PublicKeyDisplay
}

export const displayPrivateKey = (privateKey: PrivateKey): PrivateKeyDisplay => {
  return toHex(privateKey) as PrivateKeyDisplay
}

export const fromPublicKeyDisplay = (publicKeyDisplay: PublicKeyDisplay): PublicKey => {
  return fromHex(publicKeyDisplay)
}

export const fromPrivateKeyDisplay = (privateKeyDisplay: PrivateKeyDisplay): PrivateKey => {
  return fromHex(privateKeyDisplay)
} 

export const displayKeyPair = (keyPair: KeyPair): KeyPairDisplay => {
  const { publicKey, privateKey, mnemonic, mnemonicPassphrase } = keyPair
  const publicKeyDisplay = displayPublicKey(publicKey)
  const privateKeyDisplay = displayPrivateKey(privateKey)
  const mnemonicDisplay = mnemonic !== undefined ? displayMnemonic(mnemonic) : undefined
  const mnemonicDisplayWithPassphrase = mnemonic !== undefined ? displayMnemonicWithPassphrase(mnemonic, mnemonicPassphrase) : undefined
  return {
    ...keyPair,
    publicKeyDisplay,
    privateKeyDisplay,
    mnemonicDisplay,
    mnemonicDisplayWithPassphrase
  }
}
