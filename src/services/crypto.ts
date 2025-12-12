// AES-CBC hex-based utilities compatible with Node.js backend
// Keys and IV are expected as hex strings provided via Vite env vars:
// VITE_ENCRYPTION_KEY (hex, 32 bytes -> 64 hex chars)
// VITE_ENCRYPTION_IV (hex, 16 bytes -> 32 hex chars)

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function hexToUint8Array(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) throw new Error('Invalid hex string');
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    arr[i / 2] = Number.parseInt(hex.slice(i, i + 2), 16);
  }
  return arr;
}

function uint8ArrayToHex(arr: Uint8Array): string {
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function importKeyFromHex(hexKey: string): Promise<CryptoKey> {
  const keyData = hexToUint8Array(hexKey);
  return await crypto.subtle.importKey('raw', keyData as unknown as ArrayBuffer, { name: 'AES-CBC' }, false, ['encrypt', 'decrypt']);
}

const KEY_HEX = import.meta.env.VITE_ENCRYPTION_KEY || '';
const IV_HEX = import.meta.env.VITE_ENCRYPTION_IV || '';

if (!KEY_HEX || !IV_HEX) {
  // Do not throw in the module scope for better DX in dev; functions will assert when used.
}

export async function encryptToHex(plain: string): Promise<string> {
  if (!KEY_HEX || !IV_HEX) throw new Error('VITE_ENCRYPTION_KEY and VITE_ENCRYPTION_IV must be set');
  const key = await importKeyFromHex(KEY_HEX);
  const iv = hexToUint8Array(IV_HEX);
  const data = encoder.encode(plain);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-CBC', iv: iv as unknown as ArrayBuffer }, key, data);
  return uint8ArrayToHex(new Uint8Array(encrypted));
}

export async function decryptFromHex(hexCipher: string): Promise<string> {
  if (!KEY_HEX || !IV_HEX) throw new Error('VITE_ENCRYPTION_KEY and VITE_ENCRYPTION_IV must be set');
  const key = await importKeyFromHex(KEY_HEX);
  const iv = hexToUint8Array(IV_HEX);
  const cipherBytes = hexToUint8Array(hexCipher);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-CBC', iv: iv as unknown as ArrayBuffer }, key, cipherBytes as unknown as ArrayBuffer);
  return decoder.decode(decrypted);
}

export { importKeyFromHex, hexToUint8Array, uint8ArrayToHex };
