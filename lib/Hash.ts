import { type HexString, isHexString, toHex } from "./utils/hex.ts"
import digest from "./utils/digest.ts"
import stringToUint8Array from "./utils/stringToUint8Array.ts"

export type Hash = HexString

export const isHash = (value: unknown): value is Hash => {
  return isHexString(value) && value.length === 64
}

export const messageToHash = async (message: string): Promise<Hash> => {
  return toHex(await digest(stringToUint8Array(message)))
}

