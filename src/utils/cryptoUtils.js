// cryptoUtils.js
// All the encryption logic of the project lives in this one file.
// It uses the crypto-js library, which contains both AES and DES.

import CryptoJS from "crypto-js";

// Information about each algorithm, used in the UI and in the comparison table.
export const ALGORITHMS = {
  AES: { name: "AES", keySize: "256 bits", blockSize: "128 bits", rounds: 14 },
  DES: { name: "DES", keySize: "56 bits (64 with parity bits)", blockSize: "64 bits", rounds: 16 },
};

// crypto-js works with its own type called "WordArray", not with normal bytes.
// These two small functions convert between normal bytes (Uint8Array) and WordArray.

export function bytesToWordArray(bytes) {
  return CryptoJS.lib.WordArray.create(bytes);
}

export function wordArrayToBytes(wordArray) {
  const bytes = new Uint8Array(wordArray.sigBytes);
  for (let i = 0; i < wordArray.sigBytes; i++) {
    // Each "word" holds 4 bytes; this line takes out byte number i.
    bytes[i] = (wordArray.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
  }
  return bytes;
}

// SHA-256 hash = a "fingerprint" of the file.
// If even one byte changes, the fingerprint becomes completely different.
export function sha256(bytes) {
  return CryptoJS.SHA256(bytesToWordArray(bytes)).toString();
}

// Encrypt the bytes of a file with AES or DES using a password.
// Returns a text package (JSON) that we save as the ".enc" file.
export function encryptFile(bytes, fileName, password, algorithm) {
  const data = bytesToWordArray(bytes);

  // crypto-js turns the password into a key (+ a random salt and IV),
  // then encrypts in CBC mode with PKCS7 padding.
  let encrypted;
  if (algorithm === "AES") {
    encrypted = CryptoJS.AES.encrypt(data, password);
  } else {
    encrypted = CryptoJS.DES.encrypt(data, password);
  }

  const encryptedPackage = {
    algorithm: algorithm,
    fileName: fileName,
    originalHash: sha256(bytes), // used later to check integrity and wrong passwords
    data: encrypted.toString(), // the encrypted bytes written as Base64 text
  };
  return JSON.stringify(encryptedPackage);
}

// Decrypt a ".enc" file. Returns { success, bytes, fileName, message, ... }.
export function decryptFile(encryptedText, password) {
  let encryptedPackage;
  try {
    encryptedPackage = JSON.parse(encryptedText);
  } catch {
    return { success: false, message: "This is not a valid encrypted file." };
  }

  let bytes;
  try {
    let decrypted;
    if (encryptedPackage.algorithm === "AES") {
      decrypted = CryptoJS.AES.decrypt(encryptedPackage.data, password);
    } else {
      decrypted = CryptoJS.DES.decrypt(encryptedPackage.data, password);
    }
    bytes = wordArrayToBytes(decrypted);
  } catch {
    // A wrong password can break the padding and throw an error.
    return { success: false, message: "Wrong password (or the file is damaged)." };
  }

  // Integrity check: the fingerprint of the result must match the original fingerprint.
  const decryptedHash = sha256(bytes);
  if (decryptedHash !== encryptedPackage.originalHash) {
    return { success: false, message: "Wrong password (or the file is damaged)." };
  }

  return {
    success: true,
    bytes: bytes,
    fileName: encryptedPackage.fileName,
    algorithm: encryptedPackage.algorithm,
    originalHash: encryptedPackage.originalHash,
    decryptedHash: decryptedHash,
    message: "File decrypted successfully. It is identical to the original.",
  };
}

// Used by the Compare page: encrypt and decrypt the same file with one algorithm
// and measure how long each step takes (in milliseconds).
export function measureAlgorithm(bytes, algorithm) {
  const data = bytesToWordArray(bytes);
  const password = "comparison-test-password"; // same password for both algorithms = fair test
  const cipher = algorithm === "AES" ? CryptoJS.AES : CryptoJS.DES;

  let start = performance.now();
  const encrypted = cipher.encrypt(data, password);
  const encryptionTime = performance.now() - start;

  start = performance.now();
  const decrypted = cipher.decrypt(encrypted, password);
  const decryptionTime = performance.now() - start;

  return {
    algorithm: algorithm,
    keySize: ALGORITHMS[algorithm].keySize,
    blockSize: ALGORITHMS[algorithm].blockSize,
    rounds: ALGORITHMS[algorithm].rounds,
    encryptionTime: encryptionTime,
    decryptionTime: decryptionTime,
    encryptedSize: encrypted.ciphertext.sigBytes,
    correct: sha256(wordArrayToBytes(decrypted)) === sha256(bytes),
  };
}
