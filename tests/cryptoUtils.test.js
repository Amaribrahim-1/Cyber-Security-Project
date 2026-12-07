// Automatic tests for the encryption logic.
// Run with: npm test
import CryptoJS from "crypto-js";
import { encryptFile, decryptFile, sha256, measureAlgorithm } from "../src/utils/cryptoUtils.js";

let passed = 0;
let failed = 0;

function check(testName, condition) {
  if (condition) {
    passed++;
    console.log("PASS  " + testName);
  } else {
    failed++;
    console.log("FAIL  " + testName);
  }
}

function randomBytes(size) {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i++) bytes[i] = Math.floor(Math.random() * 256);
  return bytes;
}

// Test 1: the DES example from the lecture ("The DES Algorithm Illustrated").
// Key = 133457799BBCDFF1, Message = 0123456789ABCDEF  ->  Cipher = 85E813540F0AB405
const key = CryptoJS.enc.Hex.parse("133457799BBCDFF1");
const message = CryptoJS.enc.Hex.parse("0123456789ABCDEF");
const lectureResult = CryptoJS.DES.encrypt(message, key, {
  mode: CryptoJS.mode.ECB,
  padding: CryptoJS.pad.NoPadding,
});
check(
  "DES lecture example gives 85E813540F0AB405",
  lectureResult.ciphertext.toString().toUpperCase() === "85E813540F0AB405"
);

// Test 2: encrypt then decrypt gives back the exact same bytes (many sizes, both algorithms).
for (const algorithm of ["AES", "DES"]) {
  for (const size of [0, 1, 7, 8, 16, 1000, 10 * 1024, 100 * 1024, 1024 * 1024]) {
    const original = randomBytes(size);
    const encryptedText = encryptFile(original, "test.bin", "secret123", algorithm);
    const result = decryptFile(encryptedText, "secret123");
    check(
      `${algorithm} encrypt + decrypt, ${size} bytes`,
      result.success && result.bytes.length === size && sha256(result.bytes) === sha256(original)
    );
  }
}

// Test 3: a wrong password is always detected.
for (const algorithm of ["AES", "DES"]) {
  let allDetected = true;
  for (let i = 0; i < 300; i++) {
    const encryptedText = encryptFile(randomBytes(500), "a.bin", "right-password", algorithm);
    const result = decryptFile(encryptedText, "wrong-password-" + i);
    if (result.success) allDetected = false;
  }
  check(`${algorithm} wrong password detected (300 tries)`, allDetected);
}

// Test 4: a file that is not an encrypted file is rejected.
check("Invalid file is rejected", decryptFile("hello", "x").success === false);

// Test 5: a changed (tampered) encrypted file is rejected.
const encryptedPackage = JSON.parse(encryptFile(randomBytes(2000), "a.bin", "p", "AES"));
const position = 40;
const changedLetter = encryptedPackage.data[position] === "A" ? "B" : "A";
encryptedPackage.data =
  encryptedPackage.data.slice(0, position) + changedLetter + encryptedPackage.data.slice(position + 1);
check("Tampered file is rejected", decryptFile(JSON.stringify(encryptedPackage), "p").success === false);

// Test 6: same file + same password twice gives different results (because of the random salt).
const sameFile = randomBytes(100);
check(
  "Random salt: two encryptions are different",
  encryptFile(sameFile, "a", "p", "AES") !== encryptFile(sameFile, "a", "p", "AES")
);

// Test 7: the comparison function works for both algorithms.
const sample = randomBytes(1024 * 1024);
const aes = measureAlgorithm(sample, "AES");
const des = measureAlgorithm(sample, "DES");
check("measureAlgorithm works for AES and DES", aes.correct && des.correct);
console.log(
  `  1 MB -> AES: ${aes.encryptionTime.toFixed(1)} ms / ${aes.decryptionTime.toFixed(1)} ms,` +
    ` DES: ${des.encryptionTime.toFixed(1)} ms / ${des.decryptionTime.toFixed(1)} ms`
);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
