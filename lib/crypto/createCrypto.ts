import * as Crypto from "./Crypto.ts"
import * as PrimaryKey from "./PrimaryKey.ts"
import { toPrimaryKeyLength } from "./toPrimaryKeyLength.ts"
import { type CryptoName, cryptoNames } from "./CryptoNames.ts"

type Options = {
  name: CryptoName
  publicKeyLength: number
  privateKeyLength: number
}

export const createCrypto = (options: Options) => {

  const { name, publicKeyLength, privateKeyLength } = options
  const index = cryptoNames.indexOf(name)
  const primaryKeyLength = toPrimaryKeyLength(publicKeyLength)

  const isPublicKey = Crypto.isPublicKey(publicKeyLength) 
  const isPrivateKey = Crypto.isPrivateKey(privateKeyLength) 
  const publicKeyToPrimaryKey = Crypto.publicKeyToPrimaryKey(publicKeyLength, index)
  const displayPublicKey = Crypto.displayPublicKey
  const displayPrivateKey = Crypto.displayPrivateKey

  const isPrimaryKey = PrimaryKey.isPrimaryKey(primaryKeyLength, index)
  const appendCryptoIndexToPrimaryChars = PrimaryKey.appendCryptoIndexToPrimaryChars(index)
  const removeCryptoIndexFromPrimaryKey = PrimaryKey.removeCryptoIndexFromPrimaryKey(primaryKeyLength, index)
  const splitPrimaryKeyAndCryptoIndex = PrimaryKey.splitPrimaryKeyAndCryptoIndex(primaryKeyLength, index)
  const primaryKeyToPublicKey = PrimaryKey.primaryKeyToPublicKey(primaryKeyLength, index)

  return {
    isPublicKey,
    isPrivateKey,
    displayPublicKey,
    displayPrivateKey,
    isPrimaryKey,
    appendCryptoIndexToPrimaryChars,
    removeCryptoIndexFromPrimaryKey,
    splitPrimaryKeyAndCryptoIndex,
    publicKeyToPrimaryKey,
    primaryKeyToPublicKey
  }
}