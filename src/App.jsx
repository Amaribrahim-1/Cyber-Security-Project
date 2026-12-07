// App.jsx
// The main component: shows the header, the 3 tab buttons and the active page.
import { useState } from "react";
import EncryptPage from "./components/EncryptPage.jsx";
import DecryptPage from "./components/DecryptPage.jsx";
import ComparePage from "./components/ComparePage.jsx";
import "./App.css";

// Main component of the app. The active tab is kept in a simple state variable (no router).
function App() {
  const [activeTab, setActiveTab] = useState("encrypt");

  return (
    <div className="app">
      <header className="header">
        <h1>Secure File Encryption System</h1>
        <p>Protecting files with AES and DES</p>
      </header>

      <nav className="tabs">
        <button
          className={activeTab === "encrypt" ? "tab active" : "tab"}
          onClick={() => setActiveTab("encrypt")}
        >
          Encrypt
        </button>
        <button
          className={activeTab === "decrypt" ? "tab active" : "tab"}
          onClick={() => setActiveTab("decrypt")}
        >
          Decrypt
        </button>
        <button
          className={activeTab === "compare" ? "tab active" : "tab"}
          onClick={() => setActiveTab("compare")}
        >
          Compare AES vs DES
        </button>
      </nav>

      <main className="card">
        {activeTab === "encrypt" && <EncryptPage />}
        {activeTab === "decrypt" && <DecryptPage />}
        {activeTab === "compare" && <ComparePage />}
      </main>

      <footer className="footer">Computer Security – Practical Project</footer>
    </div>
  );
}

export default App;
