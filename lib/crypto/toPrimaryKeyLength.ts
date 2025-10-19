import { toBase32Length } from "../Base32.ts"

export const toPrimaryKeyLength = (bytesLength: number): number => {
  return toBase32Length(bytesLength) + 1 // +1 for the Crypto index
}

