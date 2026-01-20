import { fromPublicKeyDisplay, type KeyPair, type PublicKeyDisplay } from "../crypto/KeyPair.ts"
import type { SignatureDisplay } from "../crypto/Cryptos.ts"
import { displayPublicKeyByCryptoName, isPublicKeyDisplayByCryptoName, displaySignatureByCryptoName, isSignatureDisplayByCryptoName, sign as signByCryptoName, verify as verifyByCryptoName } from "../crypto/Cryptos.ts"
import {  } from "../crypto/Cryptos.ts"
import { type Hash, messageToHash } from "../Hash.ts"
import { isCryptoName, type CryptoName } from "../crypto/CryptoNames.ts"
import { fromHex } from "../Hex.ts"
import { parseRawOperation, toRawOperation, type RawOperation } from "./RawOperation.ts"
import { isOwnable, type Operation } from "./Operation.ts"
import { isNameKey, parseNameKey } from "../../NameKey.ts"
import isObject from "../utils/isObject.ts"
import isString from "../utils/isString.ts"
import isNumber from "../utils/isNumber.ts"
import { type PrimaryKey, isPrimaryKey, publicKeyToPrimaryKey } from "../../PrimaryKey.ts"
import { isPublicKeyDisplay } from "../../Crypto.ts";

export type Datetime = string | number

export type Message = {
  raw: RawOperation
  cryptoName: CryptoName
  publicKey: PublicKeyDisplay
  signature: SignatureDisplay
  datetime?: Datetime
}
export type UnsignedMessage = Omit<Message, "cryptoName" | "publicKey" | "signature" | "datetime">
export type Messages = Message[]

export const isDatetime = (value: unknown): value is Datetime => {
  return isString(value) || isNumber(value)
}

export const isMessage = (value: unknown): value is Message => {
  if (isObject(value) === false) return false
  const { raw, cryptoName, publicKey, signature, datetime } = value as Message
  return (
    isString(raw) && 
    isCryptoName(cryptoName) && 
    isPublicKeyDisplayByCryptoName(cryptoName, publicKey) && 
    isSignatureDisplayByCryptoName(cryptoName, signature) && 
    (datetime === undefined || isDatetime(datetime))
  )
}

export const digest = async (rawOperation: RawOperation, datetime?: Datetime): Promise<Hash> => {
  const hash = await messageToHash(rawOperation)
  if (datetime === undefined) return hash
  const message = hash + String(datetime)
  return await messageToHash(message)
}

export const createUnsignedMessage = (operation: Operation): UnsignedMessage => {
  const raw = toRawOperation(operation)
  return { raw }
}

export const signMessage = async (message: UnsignedMessage, keyPair: KeyPair, datetime?: Datetime): Promise<Message> => {
  const { raw } = message
  const { cryptoName, publicKey, privateKey } = keyPair
  const publicKeyDisplay = displayPublicKeyByCryptoName(cryptoName, publicKey)
  const signature = await signByCryptoName(cryptoName, await digest(raw, datetime), privateKey)
  const signatureDisplay = displaySignatureByCryptoName(cryptoName, signature)
  return { raw, cryptoName, publicKey: publicKeyDisplay, signature: signatureDisplay, datetime }
}

export const signOperation = async (operation: Operation, keyPair: KeyPair, datetime?: Datetime): Promise<Message> => {
  const unsignedMessage = createUnsignedMessage(operation)
  return await signMessage(unsignedMessage, keyPair, datetime)
}

export const signOperations = async (operations: Operation[], keyPair: KeyPair, datetime?: Datetime): Promise<Messages> => {
  const promises = operations.map(operation => signOperation(operation, keyPair, datetime))
  return await Promise.all(promises)
}

export const verifyMessage = async (message: Message): Promise<boolean> => {
  const { raw, cryptoName, publicKey: publicKeyDisplay, signature: signatureDisplay, datetime } = message
  const messageHash = await digest(raw, datetime)
  const publicKey = fromHex(publicKeyDisplay)
  const signature = fromHex(signatureDisplay)
  return verifyByCryptoName(cryptoName, messageHash, signature, publicKey)
}

export const isSignedByOwner = async (message: Message): Promise<boolean> => {
  if (await verifyMessage(message) === false) return false
  try {
    const operation = await parseRawOperation(message.raw)
    if (isOwnable(operation) === false) return false
    let primaryKey: PrimaryKey | undefined = undefined
    if (isNameKey(operation.id)) {
      [primaryKey] = parseNameKey(operation.id)
    } else if (isPrimaryKey(operation.id)) {
      primaryKey = operation.id
    } else if (isPublicKeyDisplay(operation.id)) {
      primaryKey = publicKeyToPrimaryKey(message.cryptoName, fromPublicKeyDisplay(operation.id))
    }
    if (primaryKey === undefined) return false
    const primaryKeySigner = publicKeyToPrimaryKey(message.cryptoName, fromPublicKeyDisplay(message.publicKey))
    return primaryKey === primaryKeySigner
  } catch {
    return false
  }
}
