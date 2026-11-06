import { isHexString, toHex } from "./Hex.ts"
import digest from "./utils/digest.ts"
import stringToUint8Array from "./utils/stringToUint8Array.ts"
import type { Flavor } from "./utils/Flavor.ts"
import type { HexString } from "./Hex.ts"

export type Hash = Flavor<HexString, "Hash">

export const isHash = (value: unknown): value is Hash => {
  return isHexString(value) && value.length === 64
}

export const messageToHash = async (message: string): Promise<Hash> => {
  return toHex(await digest(stringToUint8Array(message))) as Hash
}

export const bytesToHash = async (bytes: Uint8Array | ArrayBuffer): Promise<Hash> => {
  return toHex(await digest(new Uint8Array(bytes))) as Hash
}

export const stringToHash = async (str: string): Promise<Hash> => {
  return await bytesToHash(stringToUint8Array(str))
}
