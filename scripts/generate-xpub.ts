import { generateMnemonic, generateXPub, displayMnemonic } from "../Crypto.ts"

const mnemonic = generateMnemonic()
const xpub = generateXPub(mnemonic)

console.log("Mnemonic:", displayMnemonic(mnemonic))
console.log("XPub:", xpub)