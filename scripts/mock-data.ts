import { toFingerprintDisplay } from "../Fingerprint.ts";
import mockData from "../test/data.mock.ts"

for (const data of mockData) {
  const { nameKey } = data
  const fingerprintDisplay = await toFingerprintDisplay(nameKey)
  console.log(nameKey, fingerprintDisplay)
}
