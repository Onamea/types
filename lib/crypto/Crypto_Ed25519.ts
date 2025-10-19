import { 
  NAME, 
  PUBLIC_KEY_LENGTH, 
  PRIVATE_KEY_LENGTH, 
  isSignature, 
  sign, 
  verify, 
  generateKeyPair, 
  keyPairFromPrivateKey 
} from "./Signature_Ed25519.ts"
import { createCrypto } from "./createCrypto.ts"

// TODO: 
//export type ExportedKeyPair = JWT

const crypto = createCrypto({ 
  name: NAME,
  publicKeyLength: PUBLIC_KEY_LENGTH,
  privateKeyLength: PRIVATE_KEY_LENGTH
})

export const create = () => {
  return {
    ...crypto,
    isSignature,
    sign,
    verify,
    generateKeyPair,
    keyPairFromPrivateKey
  }
}
