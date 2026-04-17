import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import FindingDetail from "./pages/FindingDetail";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedFinding, setSelectedFinding] = useState(null);

  const navigate = (target, finding = null) => {
    setPage(target);
    if (finding) setSelectedFinding(finding);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-logo" onClick={() => navigate("dashboard")}>
          <span className="logo-icon">⬡</span>
          <span className="logo-text">CortextGuard</span>
          <span className="logo-badge">AI-Powered</span>
        </div>
        <div className="nav-links">
          <button className={page === "dashboard" ? "nav-btn active" : "nav-btn"} onClick={() => navigate("dashboard")}>Dashboard</button>
          <span className="nav-status">
            <span className="pulse-dot"></span>
            Live Scan
          </span>
        </div>
      </nav>

      <main className="main-content">
        {page === "dashboard" && <Dashboard onSelectFinding={(f) => navigate("detail", f)} />}
        {page === "detail" && <FindingDetail finding={selectedFinding} onBack={() => navigate("dashboard")} />}
      </main>
    </div>
  );
}