export default (obj: { [key: string]: number }): Uint8Array => {
  const arr = Object.keys(obj).map((key) => obj[key])
  return new Uint8Array(arr)
}