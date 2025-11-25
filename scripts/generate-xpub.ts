import { generateMnemonic, generateXPub, toMnemonicString } from "../Crypto.ts"

const mnemonic = generateMnemonic()
const xpub = generateXPub(mnemonic)

console.log("Mnemonic:", toMnemonicString(mnemonic))
console.log("XPub:", xpub)