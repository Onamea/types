export type Uint8ArrayAsJSON = Record<string, number>

export const parseUint8ArrayObject = (obj: Uint8ArrayAsJSON): Uint8Array => {
  return new Uint8Array(Object.values(obj))
}
