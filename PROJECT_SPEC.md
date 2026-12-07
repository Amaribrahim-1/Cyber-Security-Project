# PROJECT SPEC — Secure File Encryption System (AES & DES)

> **For Claude Code:** Build this whole project from this file, in one go, inside the current (empty) folder.
> Follow every rule below exactly. When you finish, run the checks in the "Definition of Done" section and fix anything that fails.

---

## 0. Context (read first)

- This is a university **Computer Security** course practical project, made by a team of **5 students**.
- Every student will be asked about the code **individually** in an oral exam, so **the code must be as simple as possible**.
- The team knows **JavaScript + React**. They are students, not experts.
- Course topics this project connects to: **CIA triad** (Confidentiality = encryption, Integrity = hash check), **DES** (the course used "The DES Algorithm Illustrated" by J. Orlin Grabbe: 64-bit blocks, 56-bit effective key, 16 rounds, ECB/CBC modes, padding), symmetric-key encryption.

### The official project requirements (all must be met)

> **Project 2 – Secure File Encryption System.** Develop an application for protecting files using DES and AES.
> - Select a file.
> - Encrypt the file using AES.
> - Decrypt the encrypted file.
> - Implement DES encryption and decryption.
> - Compare DES and AES based on: Encryption Time, Decryption Time, Key Size.
> - Handle incorrect keys/passwords.
> - Verify that the decrypted file is identical to the original file.
>
> (Bonus "password-protected file vault" — **do NOT build it**.)

---

## 1. Golden rules (very important)

1. **Simplest possible code.** If there are two ways to do something, choose the easier one to read, even if it looks "beginner".
2. **Plain JavaScript** (`.jsx` / `.js`). **No TypeScript.**
3. **Plain CSS** in one file (`src/App.css`). **No Tailwind, no UI libraries, no CSS frameworks.**
4. **Only one extra dependency: `crypto-js`.** Do not add React Router, chart libraries, state libraries, icon libraries, testing frameworks, or anything else.
5. **No backend, no server, no database, no localStorage.** Everything runs in the browser.
6. Only React hooks used: **`useState`**. (No `useEffect`, `useReducer`, `useContext`, custom hooks, etc. — they are not needed.)
7. Tabs are switched with a simple `useState` variable — **no router**.
8. **Comments:** short, simple English comments that explain *what* each part does and *why*. Every function gets a one-line comment. Don't over-comment obvious JSX.
9. All encryption logic lives in **one file**: `src/utils/cryptoUtils.js`. Components must **not** call `CryptoJS` directly — they only call functions from `cryptoUtils.js`.
10. Variable and function names must be clear full words (`encryptedText`, not `et`).
11. Do not add features that are not in this spec.

---

## 2. Setup commands

```bash
npm create vite@latest . -- --template react
npm install
npm install crypto-js
```

Then:
- Delete the Vite demo content: `src/assets/`, `src/index.css`, `public/vite.svg`, and the demo code in `App.jsx`. Remove the `import './index.css'` line from `main.jsx`.
- Make sure `package.json` has `"type": "module"` (Vite adds it by default).
- Add this script to `package.json`: `"test": "node tests/cryptoUtils.test.js"`.
- Set the page `<title>` in `index.html` to `Secure File Encryption System`. Remove the vite.svg favicon link.
- Remove ESLint files/config only if they cause errors; otherwise leave them.

---

## 3. Final folder structure

```
secure-file-encryption/
├── index.html
├── package.json
├── README.md
├── tests/
│   └── cryptoUtils.test.js      ← automatic tests (given below, copy exactly)
└── src/
    ├── main.jsx
    ├── App.jsx                  ← header + 3 tab buttons + shows the active page
    ├── App.css                  ← all styles
    ├── utils/
    │   ├── cryptoUtils.js       ← ALL encryption logic (given below, copy exactly)
    │   └── fileUtils.js         ← read a file, download a file, format sizes
    └── components/
        ├── EncryptPage.jsx
        ├── DecryptPage.jsx
        └── ComparePage.jsx
```

---

## 4. `src/utils/cryptoUtils.js` — COPY EXACTLY

This file was already written and tested (25/25 tests pass, including the DES example from the course PDF). **Copy it exactly, do not change it.**

How it works, in short:
- `crypto-js` turns the password into a key using a **random salt** (so the same file + same password gives a different result each time), encrypts in **CBC mode** with **PKCS7 padding**.
- AES uses a **256-bit key**; DES uses a **64-bit key (56 effective bits)**.
- The `.enc` file is a small JSON text: `{ algorithm, fileName, originalHash, data }`.
- On decryption we compute the SHA-256 of the result and compare it with `originalHash`. This one check does two jobs: it **detects a wrong password** and it **proves the decrypted file is identical** to the original.

```js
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
```

---

## 5. `src/utils/fileUtils.js` — write exactly this

```js
// fileUtils.js
// Small helper functions for working with files in the browser.

// Read a file the user selected and return its bytes (Uint8Array).
export async function readFileAsBytes(file) {
  const arrayBuffer = await file.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}

// Read a file the user selected and return its content as text.
export async function readFileAsText(file) {
  return await file.text();
}

// Make the browser download some data as a file.
export function downloadFile(data, fileName) {
  const blob = new Blob([data]);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

// Show a size in bytes as a readable text, like "1.50 MB".
export function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}
```

---

## 6. `tests/cryptoUtils.test.js` — COPY EXACTLY

Runs with `npm test` (plain Node, no testing library).

```js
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
```

---

## 7. The UI

### 7.1 `App.jsx`
- A header: title **"Secure File Encryption System"** and a subtitle **"Protecting files with AES and DES"**.
- Three tab buttons: **Encrypt**, **Decrypt**, **Compare AES vs DES**.
- `const [activeTab, setActiveTab] = useState("encrypt");`
- Show `<EncryptPage />`, `<DecryptPage />` or `<ComparePage />` depending on `activeTab` (simple `&&` conditions).
- The active tab button has an `active` CSS class.
- A small footer line: "Computer Security – Practical Project".

### 7.2 `EncryptPage.jsx`
State (`useState`): `file`, `password`, `algorithm` (default `"AES"`), `result`, `error`, `isWorking`.

Form:
1. File input (`<input type="file">`). After choosing, show the file name and size (use `formatSize`).
2. Algorithm choice: two radio buttons — **AES (recommended)** and **DES**.
3. Password input (`type="password"`).
4. Button **"Encrypt File"**.

When the button is clicked (`handleEncrypt`):
- If no file → error "Please choose a file." If password is empty → error "Please enter a password." Stop.
- Set `isWorking` true, button text becomes "Encrypting..." and is disabled.
- Wrap the heavy work in `setTimeout(async () => { ... }, 50)` so the browser can show "Encrypting..." before it starts. (Add a comment explaining this.)
- Inside: read bytes with `readFileAsBytes`, measure time with `performance.now()` around `encryptFile(...)`, then save the result in state.
- Use `try/catch`; on error show the error message.

Result box (green) shows:
- "File encrypted successfully ✅"
- Algorithm, Original size, Encrypted file size (`encryptedText.length` bytes, via `formatSize`), Time taken (ms, 2 decimals).
- Original file SHA-256 fingerprint (full hash, small monospace text).
- "Encrypted data preview": the first 200 characters of the encrypted Base64 `data` field + "..." in a monospace box (this shows the content is unreadable). Get it with `JSON.parse(encryptedText).data`.
- Button **"Download Encrypted File"** → `downloadFile(encryptedText, file.name + ".enc")`.

### 7.3 `DecryptPage.jsx`
State: `file`, `password`, `result`, `error`, `isWorking`.

Form:
1. File input with `accept=".enc"` and a hint: "Choose a .enc file created by this app".
2. Password input.
3. Button **"Decrypt File"**.

When clicked (`handleDecrypt`):
- Same validation and `setTimeout` pattern as encrypt ("Decrypting...").
- Read the text with `readFileAsText`, measure time around `decryptFile(text, password)`.
- If `result.success` is false → show it in a **red** error box: "❌ " + `result.message`.

Success box (green) shows:
- "✅ " + `result.message`
- Original file name, Algorithm used, Decrypted size, Time taken (ms).
- **Integrity check** section with two lines:
  - "Original SHA-256: …"
  - "Decrypted SHA-256: …"
  - and a line "✔ The two fingerprints match – the file is identical to the original."
- Button **"Download Decrypted File"** → `downloadFile(result.bytes, result.fileName)`.

### 7.4 `ComparePage.jsx`
State: `file`, `results` (array or null), `isWorking`, `error`.

- Short explanation paragraph at the top: "Choose any file. The app will encrypt and decrypt it with AES and then with DES and measure the time of each step. Files between 1 MB and 5 MB give the clearest results."
- File input + button **"Run Comparison"** ("Running..." while working, same `setTimeout` pattern).
- On click: read bytes, then `const results = [measureAlgorithm(bytes, "AES"), measureAlgorithm(bytes, "DES")];`.

Show a **table**:

| Algorithm | Key Size | Block Size | Rounds | Encryption Time (ms) | Decryption Time (ms) | Encrypted Size | Decrypted correctly |
|---|---|---|---|---|---|---|---|

(times with 2 decimals; sizes with `formatSize`; last column "✅ Yes" / "❌ No").

Under the table show a simple **bar view made with plain CSS** (no chart library): for "Encryption Time" and "Decryption Time", one horizontal bar per algorithm, whose `width` is `(time / biggestTime) * 100 + "%"`, with the ms value written next to it. AES bar and DES bar have two different colors.

Under that, a **Conclusion** box with text built from the numbers, e.g.:
- "AES was X times faster than DES in encryption and Y times faster in decryption." (X = DES time / AES time, 1 decimal. If DES happens to be faster, write the opposite sentence correctly.)
- Then this fixed paragraph:
  "AES is preferred because: (1) its key is much longer (256 bits vs 56 bits), so brute-force attacks are impossible in practice, while DES was broken by brute force in 1998; (2) it works on bigger blocks (128 bits vs 64 bits); (3) it was designed for modern computers, so it is faster in software."

---

## 8. Styling (`App.css`) — simple and clean

- Font: `system-ui, sans-serif`. Light gray page background (`#f4f6f8`), dark text.
- Main content inside a centered white card: `max-width: 900px`, `margin: 30px auto`, `padding: 24px`, `border-radius: 10px`, light shadow.
- Tab buttons in a row; the active one has a blue background (`#2563eb`) and white text.
- Form fields stacked vertically with spacing; labels bold.
- Primary buttons blue; disabled buttons gray with `cursor: not-allowed`.
- `.success` box: light green background, green border. `.error` box: light red background, red border.
- `.hash`, `.preview`: monospace, small font, `word-break: break-all`, light gray background, padding.
- Table: full width, borders, padding in cells, header row with light gray background.
- Bars: a light gray track, a colored fill (AES = blue, DES = orange), height ~22px, rounded.
- Make it look neat on a laptop screen. No animations, no dark mode, no fancy effects.

---

## 9. `README.md`

Write a short README with:
- Project title and one-paragraph description.
- Requirements: Node.js 18+.
- How to run: `npm install` → `npm run dev` → open the shown localhost link.
- How to run the tests: `npm test`.
- How to use each tab (3 short bullet lists).
- Folder structure (same tree as section 3, with one-line descriptions).
- Notes: everything runs in the browser, no file is uploaded anywhere; recommended file size for demo ≤ 10 MB (DES is slow on big files).
- Team members section with 5 placeholder lines: `- Name 1`, … `- Name 5`.

---

## 10. Definition of Done (Claude Code: run these and fix until all pass)

1. `npm install` works with no errors.
2. `npm test` → prints **`25 passed, 0 failed`**.
3. `npm run build` finishes with no errors.
4. `npm run dev` starts, and manually (or by reasoning through the code) confirm:
   - Encrypt a PNG image with AES and a password → a `.enc` file downloads.
   - Decrypt it with the same password → green box, hashes match, download gives the same image that opens normally.
   - Decrypt it with a wrong password → red box "Wrong password (or the file is damaged)."
   - Same three steps with DES.
   - Compare tab with a ~2 MB file → table, bars and conclusion appear; AES is faster.
5. No TypeScript, no extra dependencies besides `crypto-js` (check `package.json`).
6. At the end, print a short summary of the files created.
