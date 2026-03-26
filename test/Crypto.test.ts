import { assert } from "@std/assert"
import mockData from "./data.mock.ts"
import { 
  displayPrivateKey, 
  displayPublicKey, 
  displaySignature, 
  isKeyPair, 
  isPrivateKey, 
  isPrivateKeyDisplay, 
  isPublicKey, 
  isPublicKeyDisplay, 
  isSignature, 
  isSignatureDisplay 
} from "../Crypto.ts"
import { messageToHash } from "../lib/Hash.ts"
import { sign } from "../lib/crypto/Cryptos.ts"

const hash = await messageToHash("Hello World")
const signature = await sign(mockData[0]!.cryptoName, hash, mockData[0]!.privateKey)

Deno.test("isPublicKey", () => {  
  assert(isPublicKey(mockData[0]!.publicKey))
})

Deno.test("isPublicKeyDisplay, displayPublicKey", () => {
  assert(isPublicKeyDisplay(displayPublicKey(mockData[0]!.publicKey)))
})

Deno.test("isPrivateKey", () => {  
  assert(isPrivateKey(mockData[0]!.privateKey))
})

Deno.test("isPrivateKeyDisplay, displayPrivateKey", () => {
  assert(isPrivateKeyDisplay(displayPrivateKey(mockData[0]!.privateKey)))
})

Deno.test("isSignature", () => {
  assert(isSignature(signature))
})

Deno.test("isSignatureDisplay, displaySignature", () => {
  assert(isSignatureDisplay(displaySignature(signature)))
})

Deno.test("isKeyPair", () => {
  assert(isKeyPair({
    cryptoName: mockData[0]!.cryptoName,
    publicKey: mockData[0]!.publicKey,
    privateKey: mockData[0]!.privateKey 
  }))
})

Deno.test("isKeyPairDisplay", () => {
  assert(isKeyPair({
    cryptoName: mockData[0]!.cryptoName,
    publicKey: mockData[0]!.publicKey,
    privateKey: mockData[0]!.privateKey,
    publicKeyDisplay: displayPublicKey(mockData[0]!.publicKey),
    privateKeyDisplay: displayPrivateKey(mockData[0]!.privateKey)
  }))
})
