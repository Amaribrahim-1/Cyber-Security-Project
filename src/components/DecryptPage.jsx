// DecryptPage.jsx
// Page where the user chooses a ".enc" file and a password, and decrypts the file.
import { useState } from "react";
import { decryptFile } from "../utils/cryptoUtils.js";
import { readFileAsText, downloadFile, formatSize } from "../utils/fileUtils.js";

// The "Decrypt" tab.
function DecryptPage() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  // Save the file the user chose and clear the old result.
  function handleFileChange(event) {
    setFile(event.target.files[0] || null);
    setResult(null);
    setError("");
  }

  // Check the form, then decrypt the file and check that it is identical to the original.
  function handleDecrypt() {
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

    // Decryption blocks the browser while it runs. We wait 50 ms first so that
    // React has time to show "Decrypting..." on the button before the heavy work starts.
    setTimeout(async () => {
      try {
        const encryptedText = await readFileAsText(file);

        const start = performance.now();
        const decryptResult = decryptFile(encryptedText, password);
        const timeTaken = performance.now() - start;

        if (decryptResult.success) {
          decryptResult.timeTaken = timeTaken;
          setResult(decryptResult);
        } else {
          // Wrong password, damaged file or not an encrypted file.
          setError(decryptResult.message);
        }
      } catch (err) {
        setError("Decryption failed: " + err.message);
      }
      setIsWorking(false);
    }, 50);
  }

  // Download the decrypted file with its original name.
  function handleDownload() {
    downloadFile(result.bytes, result.fileName);
  }

  return (
    <div>
      <h2>Decrypt a File</h2>

      <div className="form">
        <div className="field">
          <label>1. Choose an encrypted file</label>
          <input type="file" accept=".enc" onChange={handleFileChange} />
          <p className="hint">Choose a .enc file created by this app</p>
          {file && (
            <p className="hint">
              Selected: {file.name} ({formatSize(file.size)})
            </p>
          )}
        </div>

        <div className="field">
          <label>2. Enter the password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
          />
        </div>

        <button className="primary" onClick={handleDecrypt} disabled={isWorking}>
          {isWorking ? "Decrypting..." : "Decrypt File"}
        </button>
      </div>

      {error && <div className="error">❌ {error}</div>}

      {result && (
        <div className="success">
          <h3>✅ {result.message}</h3>
          <p><b>Original file name:</b> {result.fileName}</p>
          <p><b>Algorithm used:</b> {result.algorithm}</p>
          <p><b>Decrypted size:</b> {formatSize(result.bytes.length)}</p>
          <p><b>Time taken:</b> {result.timeTaken.toFixed(2)} ms</p>

          <h4>Integrity check</h4>
          <p>Original SHA-256:</p>
          <div className="hash">{result.originalHash}</div>
          <p>Decrypted SHA-256:</p>
          <div className="hash">{result.decryptedHash}</div>
          <p>✔ The two fingerprints match – the file is identical to the original.</p>

          <button className="primary" onClick={handleDownload}>
            Download Decrypted File
          </button>
        </div>
      )}
    </div>
  );
}

export default DecryptPage;
