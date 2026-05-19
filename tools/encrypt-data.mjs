// データファイルをAES-GCMでパスワード暗号化する
// 復号はブラウザのWeb Crypto APIで行う
import { createReadStream, readFileSync, writeFileSync } from 'fs';
import { webcrypto } from 'crypto';

const subtle = webcrypto.subtle;

async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const baseKey = await subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return await subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 200000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptFile(inputPath, outputPath, password) {
  const data = readFileSync(inputPath);
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ciphertext = new Uint8Array(
    await subtle.encrypt({ name: "AES-GCM", iv }, key, data)
  );
  // フォーマット: [magic 4byte "EIG1"][salt 16byte][iv 12byte][ciphertext]
  const magic = new TextEncoder().encode("EIG1");
  const out = new Uint8Array(magic.length + salt.length + iv.length + ciphertext.length);
  out.set(magic, 0);
  out.set(salt, magic.length);
  out.set(iv, magic.length + salt.length);
  out.set(ciphertext, magic.length + salt.length + iv.length);
  writeFileSync(outputPath, out);
  console.log(`${inputPath} (${data.length}B) -> ${outputPath} (${out.length}B)`);
}

const password = process.argv[2];
if (!password) {
  console.error("Usage: node encrypt-data.mjs <password>");
  process.exit(1);
}

await encryptFile("cards.json", "cards.json.enc", password);
await encryptFile("cards-yuru.json", "cards-yuru.json.enc", password);
console.log("Done. Use this password to unlock the app.");
