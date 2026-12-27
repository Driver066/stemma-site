// Node's built-in TS loader does not infer named exports for lz-string.
import lz from 'lz-string'
export const { compressToBase64, decompressFromBase64 } = lz
