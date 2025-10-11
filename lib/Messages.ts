import { type Fingerprint, type FingerprintDisplay, displayFingerprint } from "../Fingerprint.ts"
import type { Name } from "../Name.ts"
import type { PrimaryKey } from "../PrimaryKey.ts"
import { type PublicKey, primaryKeyToPublicKey, publicKeyToFingerprint } from "../PublicKey.ts"
import type { SignedMessage, SetMessage } from "./Message.ts"

export type Identity = {
  publicKey: PublicKey
  primaryKey: PrimaryKey
  name: Name
  fingerprint: Fingerprint
  fingerprintDisplay: FingerprintDisplay
  body: string | undefined
  tombstone: boolean
  messages: SignedMessage[]
}

export const buildFromMessages = async (messages: SignedMessage[]): Promise<Identity> => {
  const createMessage = messages.find(({ type }) => type === "CREATE")
  if (createMessage === undefined) {
    throw new Error("No CREATE message found")
  }
  const { primaryKey, name } = createMessage
  const publicKey = primaryKeyToPublicKey(primaryKey)
  const fingerprint = await publicKeyToFingerprint(publicKey)
  const fingerprintDisplay = displayFingerprint(fingerprint)
  const setMessages: SetMessage[] = messages.filter(m => m.type === "SET")
  const body = setMessages[setMessages.length - 1]?.body

  const tombstone = messages.some(({ type }) => type === "TOMBSTONE")

  return { publicKey, primaryKey, name, fingerprint, fingerprintDisplay, body, tombstone, messages }
}