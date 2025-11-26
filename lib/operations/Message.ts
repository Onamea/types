import type { KeyPair, PublicKeyDisplay, SignatureDisplay } from "../crypto/Cryptos.ts"
import { displayPublicKey, displaySignature, sign as signByCryptoName, verify as verifyByCryptoName } from "../crypto/Cryptos.ts"
import { type Hash, messageToHash } from "../Hash.ts"
import type { CryptoName } from "../crypto/CryptoNames.ts"
import { fromHex } from "../Hex.ts"

export type RawOperation = string
export type Datetime = string | number

const datetimeToString = (datetime?: Datetime): string => {
  return String(datetime ?? "")
}

type Message = {
  raw: RawOperation
  cryptoName: CryptoName
  publicKey: PublicKeyDisplay
  signature: SignatureDisplay
  datetime?: Datetime
}

type UnsignedMessage = Omit<Message, "publicKey" | "signature" | "cryptoName">

export const digest = async (rawOperation: RawOperation, datetime?: Datetime): Promise<Hash> => {
  const hash = await messageToHash(rawOperation)
  if (datetime === undefined) return hash
  const message = hash + datetimeToString(datetime)
  return await messageToHash(message)
}

export const sign = async (message: UnsignedMessage, keyPair: KeyPair, datetime?: Datetime): Promise<Message> => {
  const { raw } = message
  const { cryptoName, publicKey, privateKey } = keyPair
  const publicKeyDisplay = displayPublicKey(cryptoName, publicKey)
  const signature = await signByCryptoName(cryptoName, await digest(raw, datetime), privateKey)
  const signatureDisplay = displaySignature(cryptoName, signature)
  return { raw, cryptoName, publicKey: publicKeyDisplay, signature: signatureDisplay, datetime }
}

export const verify = async (message: Message): Promise<boolean> => {
  const { raw, cryptoName, publicKey: publicKeyDisplay, signature: signatureDisplay, datetime } = message
  const messageHash = await digest(raw, datetime)
  const publicKey = fromHex(publicKeyDisplay)
  const signature = fromHex(signatureDisplay)
  return verifyByCryptoName(cryptoName, messageHash, signature, publicKey)
}
