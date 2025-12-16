import type { CryptoName } from "./CryptoNames.ts"
import { type HexString, fromHex } from "../Hex.ts"
import { type Mnemonic, type MnemonicDisplay, displayMnemonic } from "./Mnemonic.ts"
import { displayPrivateKeyByCryptoName, displayPublicKeyByCryptoName } from "./Cryptos.ts"
import { fromMnemonicDisplay } from "../../Crypto.ts"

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
export type KeyPairDisplay = {
  cryptoName: CryptoName
  publicKey: PublicKeyDisplay
  privateKey: PrivateKeyDisplay
  mnemonic?: MnemonicDisplay
}

export const displayKeyPair = (keyPair: KeyPair): KeyPairDisplay => {
  return {
    cryptoName: keyPair.cryptoName,
    mnemonic: keyPair.mnemonic !== undefined ? displayMnemonic(keyPair.mnemonic) : undefined,
    publicKey: displayPublicKeyByCryptoName(keyPair.cryptoName, keyPair.publicKey),
    privateKey: displayPrivateKeyByCryptoName(keyPair.cryptoName, keyPair.privateKey)
  }
}

export const fromKeyPairDisplay = (keyPairDisplay: KeyPairDisplay): KeyPair => {
  return {
    cryptoName: keyPairDisplay.cryptoName,
    mnemonic: keyPairDisplay.mnemonic !== undefined ? fromMnemonicDisplay(keyPairDisplay.mnemonic) : undefined,
    publicKey: fromHex(keyPairDisplay.publicKey),
    privateKey: fromHex(keyPairDisplay.privateKey)
  }
}