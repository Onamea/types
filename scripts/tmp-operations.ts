import { keyPairFromPrivateKey } from "../Crypto.ts"
import { createCreateOperation, createDeleteOperation, createSetOperation } from "../lib/operations/Operation.ts"
import { buildIdentityFromOperations } from "../lib/operations/Operations.ts"
import { signOperation } from "../lib/operations/Message.ts"

const id = "Vanice@4SFRPPXCC685G26CSDPXKYUWRJ8E95EB3CK49T362A9QS02"

const createOperation = await createCreateOperation(id)
const body = `any text 
https://vanice.cloud/
line 3
`
const setOperation = await createSetOperation(id, createOperation.hash, body)
const deleteOperation = await createDeleteOperation(id, setOperation.hash)

console.log(createOperation)
console.log(setOperation) 
console.log(deleteOperation) 

const identity = await buildIdentityFromOperations([createOperation, setOperation, deleteOperation], id)
console.log(identity)

const privateKey = ""
const keyPair = keyPairFromPrivateKey("Schnorr", privateKey)
const message = await signOperation(createOperation, keyPair, Date.now())
console.log(message)
