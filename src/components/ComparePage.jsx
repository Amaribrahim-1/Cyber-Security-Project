// ComparePage.jsx
// Page that encrypts and decrypts the same file with AES and DES and compares them.
import { useState } from "react";
import { measureAlgorithm } from "../utils/cryptoUtils.js";
import { readFileAsBytes, formatSize } from "../utils/fileUtils.js";

// Width of a bar in percent: the biggest time gets the full width (100%).
function barWidth(time, biggestTime) {
  if (biggestTime === 0) return "0%";
  return (time / biggestTime) * 100 + "%";
}

// Build one sentence that says which algorithm was faster in one step (encryption or decryption).
function speedSentence(aesTime, desTime, stepName) {
  if (aesTime === 0 || desTime === 0) {
    return `The file is too small to measure a difference in ${stepName}.`;
  }
  if (aesTime <= desTime) {
    return `AES was ${(desTime / aesTime).toFixed(1)} times faster than DES in ${stepName}.`;
  }
  return `DES was ${(aesTime / desTime).toFixed(1)} times faster than AES in ${stepName}.`;
}

// Two horizontal bars (AES and DES) that show the time of one step.
function TimeBars({ title, aesTime, desTime }) {
  const biggestTime = Math.max(aesTime, desTime);
  return (
    <div className="bars">
      <h4>{title}</h4>
      <div className="bar-row">
        <span className="bar-label">AES</span>
        <div className="bar-track">
          <div className="bar-fill aes" style={{ width: barWidth(aesTime, biggestTime) }}></div>
        </div>
        <span className="bar-value">{aesTime.toFixed(2)} ms</span>
      </div>
      <div className="bar-row">
        <span className="bar-label">DES</span>
        <div className="bar-track">
          <div className="bar-fill des" style={{ width: barWidth(desTime, biggestTime) }}></div>
        </div>
        <span className="bar-value">{desTime.toFixed(2)} ms</span>
      </div>
    </div>
  );
}

// The "Compare AES vs DES" tab.
function ComparePage() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState("");

  // Save the file the user chose and clear the old results.
  function handleFileChange(event) {
    setFile(event.target.files[0] || null);
    setResults(null);
    setError("");
  }

  // Run AES and then DES on the same file and save both measurements.
  function handleCompare() {
    setError("");
    setResults(null);

    if (!file) {
      setError("Please choose a file.");
      return;
    }

    setIsWorking(true);

    // The comparison blocks the browser while it runs. We wait 50 ms first so that
    // React has time to show "Running..." on the button before the heavy work starts.
    setTimeout(async () => {
      try {
        const bytes = await readFileAsBytes(file);
        const newResults = [measureAlgorithm(bytes, "AES"), measureAlgorithm(bytes, "DES")];
        setResults(newResults);
      } catch (err) {
        setError("Comparison failed: " + err.message);
      }
      setIsWorking(false);
    }, 50);
  }

  // Short names for the two results, to make the code below easier to read.
  const aes = results ? results[0] : null;
  const des = results ? results[1] : null;

  return (
    <div>
      <h2>Compare AES vs DES</h2>
      <p>
        Choose any file. The app will encrypt and decrypt it with AES and then with DES and
        measure the time of each step. Files between 1 MB and 5 MB give the clearest results.
      </p>

      <div className="form">
        <div className="field">
          <label>Choose a file</label>
          <input type="file" onChange={handleFileChange} />
          {file && (
            <p className="hint">
              Selected: {file.name} ({formatSize(file.size)})
            </p>
          )}
        </div>

        <button className="primary" onClick={handleCompare} disabled={isWorking}>
          {isWorking ? "Running..." : "Run Comparison"}
        </button>
      </div>

      {error && <div className="error">❌ {error}</div>}

      {results && (
        <div>
          <h3>Results</h3>
          <table>
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Key Size</th>
                <th>Block Size</th>
                <th>Rounds</th>
                <th>Encryption Time (ms)</th>
                <th>Decryption Time (ms)</th>
                <th>Encrypted Size</th>
                <th>Decrypted correctly</th>
              </tr>
            </thead>
            <tbody>
              {results.map((row) => (
                <tr key={row.algorithm}>
                  <td><b>{row.algorithm}</b></td>
                  <td>{row.keySize}</td>
                  <td>{row.blockSize}</td>
                  <td>{row.rounds}</td>
                  <td>{row.encryptionTime.toFixed(2)}</td>
                  <td>{row.decryptionTime.toFixed(2)}</td>
                  <td>{formatSize(row.encryptedSize)}</td>
                  <td>{row.correct ? "✅ Yes" : "❌ No"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <TimeBars title="Encryption Time" aesTime={aes.encryptionTime} desTime={des.encryptionTime} />
          <TimeBars title="Decryption Time" aesTime={aes.decryptionTime} desTime={des.decryptionTime} />

          <div className="conclusion">
            <h3>Conclusion</h3>
            <p>
              {speedSentence(aes.encryptionTime, des.encryptionTime, "encryption")}{" "}
              {speedSentence(aes.decryptionTime, des.decryptionTime, "decryption")}
            </p>
            <p>
              AES is preferred because: (1) its key is much longer (256 bits vs 56 bits), so
              brute-force attacks are impossible in practice, while DES was broken by brute force
              in 1998; (2) it works on bigger blocks (128 bits vs 64 bits); (3) it was designed for
              modern computers, so it is faster in software.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComparePage;
