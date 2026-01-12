import { isNameKey, parseNameKey } from "../NameKey.ts"
import { isPrivateKeyByCryptoName, keyPairFromPrivateKey } from "../Crypto.ts"
import { readCryptoNameFromPrimaryKey } from "../PrimaryKey.ts"
import { createCreateOperation } from "../lib/operations/Operation.ts"
import { toRawOperation } from "../lib/operations/RawOperation.ts"
import { signMessage } from "../lib/operations/Message.ts"
import { fromHex } from "../lib/Hex.ts"

const nameKey = Deno.args[0] 
const privateKey = fromHex(Deno.args[1] ?? "")

if (isNameKey(nameKey) === false) {
  console.error("Invalid NameKey")
  Deno.exit(1)
}

const [primaryKey] = parseNameKey(nameKey)
const cryptoName = readCryptoNameFromPrimaryKey(primaryKey)

if (isPrivateKeyByCryptoName(cryptoName, privateKey) === false) {
  console.error(`Invalid ${ cryptoName } PrivateKey`)
  Deno.exit(1)
}

const keyPair = keyPairFromPrivateKey(cryptoName, privateKey)

// TODO: Check if private key corresponds to NameKey

const createOperation = await createCreateOperation(nameKey)
const message = {
  raw: toRawOperation(createOperation)
}

const signedMessage = await signMessage(message, keyPair, Date.now())

console.log(signedMessage.raw)
console.log(signedMessage.signature)

console.log(JSON.stringify(signedMessage, null, 2))