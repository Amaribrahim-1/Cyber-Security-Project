// EncryptPage.jsx
// Page where the user chooses a file, an algorithm and a password, and encrypts the file.
import { useState } from "react";
import { encryptFile } from "../utils/cryptoUtils.js";
import { readFileAsBytes, downloadFile, formatSize } from "../utils/fileUtils.js";

// The "Encrypt" tab.
function EncryptPage() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [algorithm, setAlgorithm] = useState("AES");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  // Save the file the user chose and clear the old result.
  function handleFileChange(event) {
    setFile(event.target.files[0] || null);
    setResult(null);
    setError("");
  }

  // Check the form, then encrypt the file and save the result.
  function handleEncrypt() {
    setError("");
    setResult(null);

    if (!file) {
      setError("Please choose a file.");
      return;
    }
    if (password === "") {
      setError("Please enter a password.");
      return;
    }

    setIsWorking(true);

    // Encryption blocks the browser while it runs. We wait 50 ms first so that
    // React has time to show "Encrypting..." on the button before the heavy work starts.
    setTimeout(async () => {
      try {
        const bytes = await readFileAsBytes(file);

        const start = performance.now();
        const encryptedText = encryptFile(bytes, file.name, password, algorithm);
        const timeTaken = performance.now() - start;

        // Read back the package so we can show the hash and a preview of the encrypted data.
        const encryptedPackage = JSON.parse(encryptedText);

        setResult({
          encryptedText: encryptedText,
          algorithm: algorithm,
          originalSize: bytes.length,
          timeTaken: timeTaken,
          originalHash: encryptedPackage.originalHash,
          preview: encryptedPackage.data.slice(0, 200) + "...",
        });
      } catch (err) {
        setError("Encryption failed: " + err.message);
      }
      setIsWorking(false);
    }, 50);
  }

  // Download the encrypted package as "<original name>.enc".
  function handleDownload() {
    downloadFile(result.encryptedText, file.name + ".enc");
  }

  return (
    <div>
      <h2>Encrypt a File</h2>

      <div className="form">
        <div className="field">
          <label>1. Choose a file</label>
          <input type="file" onChange={handleFileChange} />
          {file && (
            <p className="hint">
              Selected: {file.name} ({formatSize(file.size)})
            </p>
          )}
        </div>

        <div className="field">
          <label>2. Choose an algorithm</label>
          <div className="radio-group">
            <label className="radio">
              <input
                type="radio"
                name="algorithm"
                value="AES"
                checked={algorithm === "AES"}
                onChange={() => setAlgorithm("AES")}
              />
              AES (recommended)
            </label>
            <label className="radio">
              <input
                type="radio"
                name="algorithm"
                value="DES"
                checked={algorithm === "DES"}
                onChange={() => setAlgorithm("DES")}
              />
              DES
            </label>
          </div>
        </div>

        <div className="field">
          <label>3. Enter a password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
          />
        </div>

        <button className="primary" onClick={handleEncrypt} disabled={isWorking}>
          {isWorking ? "Encrypting..." : "Encrypt File"}
        </button>
      </div>

      {error && <div className="error">❌ {error}</div>}

      {result && (
        <div className="success">
          <h3>File encrypted successfully ✅</h3>
          <p><b>Algorithm:</b> {result.algorithm}</p>
          <p><b>Original size:</b> {formatSize(result.originalSize)}</p>
          <p><b>Encrypted file size:</b> {formatSize(result.encryptedText.length)}</p>
          <p><b>Time taken:</b> {result.timeTaken.toFixed(2)} ms</p>

          <p><b>Original file SHA-256 fingerprint:</b></p>
          <div className="hash">{result.originalHash}</div>

          <p><b>Encrypted data preview:</b></p>
          <div className="preview">{result.preview}</div>

          <button className="primary" onClick={handleDownload}>
            Download Encrypted File
          </button>
        </div>
      )}
    </div>
  );
}

export default EncryptPage;
