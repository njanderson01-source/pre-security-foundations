/** Caesar cipher (classical, insecure: for learning only) and real Web Crypto helpers (SHA-256, AES-GCM, RSA-OAEP). */
export function caesar(text: string, shift: number): string {
  const k = ((Math.trunc(shift) % 26) + 26) % 26;
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
  });
}
/** All 25 possible decryptions: shows why a 26-key cipher is trivially brute-forced. */
export function caesarBruteForce(cipher: string): { key: number; text: string }[] {
  return Array.from({ length: 25 }, (_, i) => ({ key: i + 1, text: caesar(cipher, -(i + 1)) }));
}

const enc = new TextEncoder();
const dec = new TextDecoder();
export const toHex = (buf: ArrayBuffer | Uint8Array) => Array.from(buf instanceof Uint8Array ? buf : new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
export const toB64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...(buf instanceof Uint8Array ? buf : new Uint8Array(buf))));
export const fromB64 = (s: string) => Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0));

export async function sha256(text: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

/** Derive an AES-256-GCM key from a passphrase with PBKDF2 (SHA-256). */
async function aesKey(passphrase: string, salt: Uint8Array, iterations = 200_000) {
  const base = await crypto.subtle.importKey("raw", enc.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

/** Output format: base64(salt[16] | iv[12] | ciphertext+tag). */
export async function aesEncrypt(plaintext: string, passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await aesKey(passphrase, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(plaintext)));
  const out = new Uint8Array(salt.length + iv.length + ct.length);
  out.set(salt); out.set(iv, 16); out.set(ct, 28);
  return toB64(out);
}

export async function aesDecrypt(b64: string, passphrase: string): Promise<string> {
  let raw: Uint8Array;
  try { raw = fromB64(b64); } catch { throw new Error("That isn't valid base64 ciphertext."); }
  if (raw.length < 29) throw new Error("The ciphertext is too short.");
  const key = await aesKey(passphrase, raw.slice(0, 16));
  try { return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(16, 28) }, key, raw.slice(28))); }
  catch { throw new Error("Decryption failed: wrong passphrase, or the ciphertext was changed. (AES-GCM also detects tampering.)"); }
}

export async function rsaKeyPair(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]);
}
export async function rsaEncrypt(pub: CryptoKey, text: string) { return toB64(await crypto.subtle.encrypt({ name: "RSA-OAEP" }, pub, enc.encode(text))); }
export async function rsaDecrypt(priv: CryptoKey, b64: string) {
  try { return dec.decode(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, priv, fromB64(b64))); }
  catch { throw new Error("Decryption failed: this ciphertext wasn't made with the matching public key, or it was changed."); }
}
export async function publicKeyFingerprint(pub: CryptoKey) {
  const spki = await crypto.subtle.exportKey("spki", pub);
  return toHex(await crypto.subtle.digest("SHA-256", spki)).slice(0, 32).replace(/(..)(?!$)/g, "$1:");
}
