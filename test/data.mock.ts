import type { NameKey } from "../NameKey.ts"

export default [
{ 
  cryptoName: "ECDSA" as const,
  privateKey: new Uint8Array([
    30,  38, 118, 159, 239, 195,  62,   6,
    205,   8, 202,  74, 142, 212, 251,  73,
    43,  66,  18, 129, 193, 124, 132, 145,
    200, 111,  59, 219, 159, 251,   3, 147
  ]),
  publicKey: new Uint8Array([
    3, 226, 170, 22,   9, 101, 114, 99,
    43, 218, 114, 83, 102, 201, 131, 45,
    28,  15, 231, 70, 175, 254, 125, 62,
    90, 233, 103, 50, 103, 117,  16, 13,
    74
  ]),
  name: "Vanic",
  nameKey: "Vanic@2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031" as NameKey,
  primaryName: "VAN1C",
  primaryKey: "VAN1C2B5E9HJQPKJADKCK0SD3G7XEHNFYSXKVPQ9CVS6EW8G1N5031",
  fingerprint: [
    3, 27,  1,  1, 31, 29,  2, 15, 30, 14,  8,
    28,  3,  3, 12, 21,  9, 22,  4, 12, 30, 14,
    10,  6, 22, 11, 25, 24,  9, 10,  5,  4, 30,
    9, 26, 13, 15, 12, 27,  9,  7, 28,  1, 24,
    14, 15, 31,  5, 31,  7, 31, 16
  ],
  fingerprintDisplay: "❤️☔️✒️✒️⏰🦋🍴🔥☁️⚡️☃️🌸❤️❤️🚗💡🏁🎉💪🚗☁️⚡️✈️👍🎉⚽☀️🚀🏁✈️⭐💪☁️🏁🎄🌙🔥🚗☔️🏁🙏🌸✒️🚀⚡️🔥⏰⭐⏰🙏⏰🎁",
  fingerprintedName: "Vanic❤️☔️✒️✒️⏰"
},
{
  cryptoName: "ECDSA" as const,
  privateKey: new Uint8Array([
    187, 255,  60, 249, 208, 160, 180,  21,
    226,  42,  38, 249, 135, 227,  81,  11,
    167, 218,  44,  50,  22, 173,  62,  37,
    71,  45, 235, 167,  91,   3, 251, 202
  ]),
  publicKey: new Uint8Array([
      3, 160, 102, 237, 164, 189, 228,  79,
     58, 180, 122, 219, 207,  21,  68,  10,
    124, 132, 224, 153, 107,  66,  40,  58,
    124, 114, 201, 255, 164,  17, 148, 233,
     38
  ]),
  name: "Mike",
  nameKey: "Mike@U95WVH7KND3TUF7HAH0AFJ2E16BB88M3MY3JS7YT84CMW4K031" as NameKey,
  primaryName: "MIKE",
  primaryKey: "M1KEU95WVH7KND3TUF7HAH0AFJ2E16BB88M3MY3JS7YT84CMW4K031",
  fingerprint: [
    23, 19, 31, 18,  8, 14,  2, 29,  3, 26, 19,
    27, 31, 17,  7, 22, 28,  3, 10, 11, 29,  1,
    31, 23, 31, 24, 21, 27, 30,  0,  7, 26, 23,
    27, 31, 14, 25,  6,  7,  6, 31,  2,  6,  4,
    26,  8, 24, 13, 21, 17, 13,  0
  ],
  fingerprintDisplay: "☕️👑⏰🔑☃️⚡️🍴🦋❤️🎄👑☔️⏰🏠🙏🎉🌸❤️✈️⚽🦋✒️⏰☕️⏰🚀💡☔️☁️😀🙏🎄☕️☔️⏰⚡️☀️👍🙏👍⏰🍴👍💪🎄☃️🚀🌙💡🏠🌙😀",
  fingerprintedName: "Mike☕️👑⏰🔑☃️⚡️"
},
{
  cryptoName: "Ed25519" as const,
  privateKey: new Uint8Array([
     48,  46,   2,   1,   0, 48,   5,   6,   3,  43,
    101, 112,   4,  34,   4, 32, 198, 101, 239, 237,
     88,   1,  33, 108,  20, 83, 198, 166,  32, 142,
    136, 188, 182, 205, 250, 46,  53, 169,  72, 136,
    214, 194,  96,  28,  60, 25, 121,   6
  ]),
  publicKey: new Uint8Array([
     91,  91, 247, 142, 149,  70, 247, 117,
     68, 200,  67, 244, 211,  52,  43,  85,
    205, 254, 129, 243,  96,  27, 205, 231,
    183,  39,   8,  29, 206, 126, 111, 130
  ]),
  name: "Bddy",
  nameKey: "Bddy@F3MN8UUQAH688FTD6D1BAQ6YW0FKC0DVUSWQ4V41UKKXDX100" as NameKey,
  primaryName: "BDDY",
  primaryKey: "BDDYF3MN8UUQAH688FTD6D1BAQ6YW0FKC0DVUSWQ4V41UKKXDX100",
  fingerprint: [
     4, 23,  1, 23, 17, 23, 19,  1, 30, 17, 25,
     1,  0, 21, 24, 15, 12, 17, 25, 16, 30, 21,
     8, 13, 26,  5,  4, 27, 26, 29,  9, 17,  3,
     9, 19, 22, 26, 29, 24, 15, 29, 20, 19,  8,
    31, 29, 22,  4, 30, 23, 25, 16
  ],
  fingerprintDisplay: "💪☕️✒️☕️🏠☕️👑✒️☁️🏠☀️✒️😀💡🚀🔥🚗🏠☀️🎁☁️💡☃️🌙🎄⭐💪☔️🎄🦋🏁🏠❤️🏁👑🎉🎄🦋🚀🔥🦋🎵👑☃️⏰🦋🎉💪☁️☕️☀️🎁",
  fingerprintedName: "Bddy💪☕️✒️☕️🏠☕️"
},
{
  cryptoName: "Schnorr" as const,
  publicKey: new Uint8Array([
    140, 111, 177, 160, 189, 114, 110,
     74, 148, 170,  66, 159,  46, 160,
     67,  50,  20, 226, 228, 146, 238,
    172,  16,  55, 183, 246,  46, 132,
    240, 145, 152, 154
  ]),
  privateKey: new Uint8Array([
     15, 119,  44, 245,  32, 208, 156,   2,
    204,   0, 242,  96,  31,   4,  55, 106,
     60, 134,  17, 154, 150, 129, 147,  26,
    176,  71, 183,  43, 204, 151, 237, 128
  ]),
  name: "HHQ",
  nameKey: "HHQ@U385WE9Q4N55A8AFJW82368AE5S4JWTP10DWQXRQ89V4HK2D02" as NameKey,
  primaryKey: "HHQU385WE9Q4N55A8AFJW82368AE5S4JWTP10DWQXRQ89V4HK2D02",
  fingerprint: [
     2, 29, 12,  5,  6, 18, 12,  3,  5, 23,  0,
    19,  6, 28,  3,  3, 11,  4, 20, 20, 16, 12,
    28, 21, 27, 10,  7, 27, 14, 30, 11, 26, 15,
    20, 29, 12,  2,  8, 17,  9, 26, 30, 12,  8,
    30, 14, 28,  5, 28, 25, 10, 16
  ],
  fingerprintDisplay: "🍴🦋🚗⭐👍🔑🚗❤️⭐☕️😀👑👍🌸❤️❤️⚽💪🎵🎵🎁🚗🌸💡☔️✈️🙏☔️⚡️☁️⚽🎄🔥🎵🦋🚗🍴☃️🏠🏁🎄☁️🚗☃️☁️⚡️🌸⭐🌸☀️✈️🎁",
  fingerprintedName: "HHQ🍴🦋🚗⭐👍🔑🚗"
},
{
  cryptoName: "Schnorr" as const,
  publicKey: new Uint8Array(),
  publicKeyDisplay: "52cb421b879ce70d22236d97881f2b4dc29fe3b669bd8ef783843f6aeda70d26",
  privateKey: new Uint8Array(),
  privateKeyDisplay: "5b8e404b5df0688b1c9d0eaa970237c30e159b25b9bf180493bb08cf9b3a9050",
  mnemonicDisplay: "own lens expand club ranch barrel gravity round bulb display forum cannon",
  name: "Ab",
  nameKey: "Ab@5M46V7KKKGT8H3DPBRG7SB9Q19YRWPD6XRWWV3GGYPNUD71MK02" as NameKey,
  primaryKey: "AB5M46V7KKKGT8H3DPBRG7SB9Q19YRWPD6XRWWV3GGYPNUD71MK02",
  fingerprintedName: "Ab🌸💪🎵👍🎄☃️☔️🦋",
  fingerprint: [
    28,  4, 20,  6, 26,  8, 27, 29,  8,  4, 29,
     9, 13, 14, 22, 19, 21,  1,  3, 27, 15, 26,
     9, 11,  3, 31,  7, 28, 16, 18, 21, 13, 19,
    18, 19, 11, 15, 25, 31,  8, 23, 26, 19, 19,
    28, 26, 21,  5, 28,  5, 16, 16
  ],
  fingerprintDisplay: "🌸💪🎵👍🎄☃️☔️🦋☃️💪🦋🏁🌙⚡️🎉👑💡✒️❤️☔️🔥🎄🏁⚽❤️⏰🙏🌸🎁🔑💡🌙👑🔑👑⚽🔥☀️⏰☃️☕️🎄👑👑🌸🎄💡⭐🌸⭐🎁🎁"
}
]
