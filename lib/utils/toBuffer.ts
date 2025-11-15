export default (arr: Uint8Array): ArrayBuffer => {
  return new Uint8Array(arr).buffer
}
