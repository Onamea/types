import { isNameKey, parseNameKey } from "../NameKey.ts"
import { isPrivateKey } from "../KeyPair.ts"
import { readCryptoNameFromPrimaryKey } from "../PrimaryKey.ts"
import { createCreateOperation, signOperation, toRawOperation } from "../lib/operations/Operation.ts"
import { fromHex } from "../lib/Hex.ts"

const nameKey = Deno.args[0] 
const privateKey = fromHex(Deno.args[1] ?? "")

if (!isNameKey(nameKey)) {
  console.error("Invalid NameKey")
  Deno.exit(1)
}

const [primaryKey, name] = parseNameKey(nameKey)
const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)

if (!isPrivateKey(cryptoName, privateKey)) {
  console.error(`Invalid ${ cryptoName } PrivateKey`)
  Deno.exit(1)
}

const createOperation = await createCreateOperation(primaryKey, name)
const signedOperation = await signOperation(createOperation, privateKey)
const { signature } = signedOperation

console.log(signedOperation)
console.log(toRawOperation(signedOperation))
console.log(signedOperation.signature)

console.log(JSON.stringify({
  raw: toRawOperation(signedOperation),
  signature
}))