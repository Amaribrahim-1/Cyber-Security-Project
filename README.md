# Secure File Encryption System (AES & DES)

A small web application that protects files with symmetric-key encryption. The user chooses a file and a password, encrypts it with **AES** (256-bit key) or **DES** (56-bit effective key), and gets back an encrypted `.enc` file. The same password decrypts it again. The app detects wrong passwords, checks with a SHA-256 fingerprint that the decrypted file is identical to the original, and compares AES and DES by encryption time, decryption time and key size. It was made for the Computer Security course (CIA triad: confidentiality = encryption, integrity = hash check).

**Live demo:** https://amaribrahim-1.github.io/Cyber-Security-Project/

## Requirements

- Node.js 18 or newer

## How to run

```bash
npm install
npm run dev
```

Then open the localhost link shown in the terminal (usually http://localhost:5173).

## How to run the tests

```bash
npm test
```

It should print `25 passed, 0 failed`.

## How to use

**Encrypt tab**
- Choose any file.
- Choose AES (recommended) or DES, and type a password.
- Click **Encrypt File**, then **Download Encrypted File** to save the `.enc` file.

**Decrypt tab**
- Choose a `.enc` file created by this app.
- Type the same password that was used to encrypt it.
- Click **Decrypt File**: the app shows both SHA-256 fingerprints (they must match), then click **Download Decrypted File**. A wrong password shows a red error message.

**Compare AES vs DES tab**
- Choose a file (1 MB to 5 MB gives the clearest results).
- Click **Run Comparison**.
- Read the table, the time bars and the conclusion.

## Folder structure

```
secure-file-encryption/
├── index.html                   ← the HTML page that loads the app
├── package.json                 ← project info, scripts and dependencies
├── README.md                    ← this file
├── tests/
│   └── cryptoUtils.test.js      ← automatic tests for the encryption logic (npm test)
└── src/
    ├── main.jsx                 ← starts React and shows the App
    ├── App.jsx                  ← header + 3 tab buttons + shows the active page
    ├── App.css                  ← all styles
    ├── utils/
    │   ├── cryptoUtils.js       ← ALL encryption logic (AES, DES, SHA-256, timing)
    │   └── fileUtils.js         ← read a file, download a file, format sizes
    └── components/
        ├── EncryptPage.jsx      ← the Encrypt tab
        ├── DecryptPage.jsx      ← the Decrypt tab
        └── ComparePage.jsx      ← the Compare AES vs DES tab
```

## Notes

- Everything runs in the browser. No file is uploaded anywhere; there is no server and no database.
- Recommended file size for the demo: 10 MB or less (DES is slow on big files).

## Team members

- Name 1
- Name 2
- Name 3
- Name 4
- Name 5
