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

export const displayPublicKey = (publicKey: PublicKey): PublicKeyDisplay => {
  return toHex(publicKey)
}

export const displayPrivateKey = (privateKey: PrivateKey): PrivateKeyDisplay => {
  return toHex(privateKey)
}

export const fromPublicKeyDisplay = (publicKeyDisplay: PublicKeyDisplay): PublicKey => {
  return fromHex(publicKeyDisplay)
}

export const fromPrivateKeyDisplay = (privateKeyDisplay: PrivateKeyDisplay): PrivateKey => {
  return fromHex(privateKeyDisplay)
} 

export const displayKeyPair = (keyPair: KeyPair): KeyPairDisplay => {
  const { mnemonic, publicKey, privateKey } = keyPair
  const mnemonicDisplay = mnemonic !== undefined ? displayMnemonic(mnemonic) : undefined
  const publicKeyDisplay = displayPublicKey(publicKey)
  const privateKeyDisplay = displayPrivateKey(privateKey)
  return {
    ...keyPair,
    publicKeyDisplay,
    privateKeyDisplay,
    mnemonicDisplay
  }
}


