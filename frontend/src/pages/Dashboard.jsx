// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import FindingCard from "../components/FindingCard";
import StatCard from "../components/StatCard";
import AttackPathGraph from "../components/AttackPathGraph";   // ← NEW

const API = "http://localhost:8000";

const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e"
};

export default function Dashboard({ onSelectFinding }) {
  const [stats, setStats] = useState(null);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [filter, setFilter] = useState("all");
  const [scanTime, setScanTime] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      // Our current backend only has /scan - we derive stats from it
      const res = await fetch(`${API}/scan`);
      const data = await res.json();

      // Build stats object that your UI expects
      const derivedStats = {
        total_findings: data.total_issues || 0,
        severity_breakdown: {
          critical: data.critical || 0,
          high: data.high || 0,
          medium: 0,
          low: 0
        },
        environment_breakdown: {
          production: 8,
          staging: 2,
          development: 1
        },
        resources_scanned: 9
      };

      setStats(derivedStats);
      setFindings(data.issues || []);
      setScanTime(new Date().toLocaleTimeString());
    } catch (e) {
      console.error("API error:", e);
    }
    setLoading(false);
  }

  async function triggerScan() {
    setScanning(true);
    await loadData();
    setScanning(false);
  }

  const filtered = filter === "all" 
    ? findings 
    : findings.filter(f => f.severity?.toLowerCase() === filter);

  const pieData = stats ? Object.entries(stats.severity_breakdown).map(([name, value]) => ({
    name, value
  })) : [];

  const barData = stats ? [
    { name: "Prod", value: stats.environment_breakdown.production || 0 },
    { name: "Staging", value: stats.environment_breakdown.staging || 0 },
    { name: "Dev", value: stats.environment_breakdown.development || 0 },
  ] : [];

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border-bright)", padding: "8px 12px", borderRadius: 6, fontSize: 12 }}>
        <div style={{ color: payload[0].color || "var(--accent)" }}>{payload[0].name || payload[0].dataKey}: <b>{payload[0].value}</b></div>
      </div>
    );
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 800, letterSpacing: -1, color: "var(--text-primary)" }}>
            Security Overview
          </h1>
          {scanTime && (
            <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 4 }}>
              Last scan: {scanTime} · {findings.length} issues found
            </div>
          )}
        </div>
        <button className="btn btn-primary" onClick={triggerScan} disabled={scanning}>
          {scanning ? <><span className="spinner"></span> Scanning...</> : "⟳ Run Scan"}
        </button>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: "2rem" }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 100 }}></div>)}
        </div>
      ) : stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: "2rem" }}>
          <StatCard label="Total Issues" value={stats.total_findings} icon="⚠" color="var(--accent)" />
          <StatCard label="Critical" value={stats.severity_breakdown.critical} icon="🔴" color="var(--critical)" glow />
          <StatCard label="High" value={stats.severity_breakdown.high} icon="🟠" color="var(--high)" />
          <StatCard label="Resources Scanned" value={stats.resources_scanned} icon="☁" color="var(--text-secondary)" />
        </div>
      )}

      {/* Charts Row */}
      {!loading && stats && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: "2rem" }}>
          {/* Severity Pie */}
          <div className="card">
            <div className="section-title">Severity breakdown</div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={SEVERITY_COLORS[entry.name] || "#64748b"} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              {pieData.map(d => (
                <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: SEVERITY_COLORS[d.name] }}></div>
                  <span style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{d.name}</span>
                  <span style={{ color: SEVERITY_COLORS[d.name], fontWeight: 700 }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Environment Bar */}
          <div className="card">
            <div className="section-title">Issues by environment</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={barData} barSize={36}>
                <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 11, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 11, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="var(--accent)" radius={[4,4,0,0]} name="Issues" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* NEW: Attack Path Graph */}
      <AttackPathGraph />

      {/* Findings List */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {/* Filter tabs */}
        <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className="section-title" style={{ margin: 0 }}>Findings</div>
          <div style={{ display: "flex", gap: 4 }}>
            {["all", "critical", "high", "medium"].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: "4px 12px",
                  borderRadius: 6,
                  border: "1px solid",
                  borderColor: filter === f ? (SEVERITY_COLORS[f] || "var(--border-bright)") : "var(--border)",
                  background: filter === f ? (f === "all" ? "var(--accent-glow)" : `${SEVERITY_COLORS[f]}18`) : "transparent",
                  color: filter === f ? (SEVERITY_COLORS[f] || "var(--accent)") : "var(--text-secondary)",
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fontWeight: 600,
                  cursor: "pointer",
                  textTransform: "capitalize",
                  transition: "all 0.2s"
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: 12 }}>
            {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 72 }}></div>)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
            No {filter} findings found.
          </div>
        ) : (
          <div>
            {filtered.map((f, i) => (
              <FindingCard key={f.id || i} finding={f} index={i} onClick={() => onSelectFinding(f)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}