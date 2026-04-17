import { useState, useEffect } from "react";

const API = "http://localhost:8000";

const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e"
};

export default function FindingDetail({ finding, onBack }) {
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [tab, setTab] = useState("overview");
  const [remediation, setRemediation] = useState(null);
  const [remediating, setRemediating] = useState(false);
  const [remediationDone, setRemediationDone] = useState(false);

  useEffect(() => {
    fetchAI();
  }, [finding.id]);

  async function fetchAI() {
    setAiLoading(true);
    setAi(null);
    try {
      const res = await fetch(`${API}/api/findings/${finding.id}/analyze`);
      const data = await res.json();
      setAi(data);
    } catch (e) {
      console.error("AI error:", e);
    }
    setAiLoading(false);
  }

  async function applyRemediation() {
    setRemediating(true);
    try {
      const res = await fetch(`${API}/api/remediate/${finding.id}`, { method: "POST" });
      const data = await res.json();
      setRemediation(data);
      setRemediationDone(true);
      setTab("remediation");
    } catch (e) {
      console.error("Remediation error:", e);
    }
    setRemediating(false);
  }

  const sc = SEVERITY_COLORS[finding.severity] || "#64748b";
  const riskScore = ai?.ai_analysis?.risk_score ?? finding.local_risk_score;
  const circumference = 2 * Math.PI * 22;
  const progress = (riskScore / 100) * circumference;

  return (
    <div>
      {/* Back + Header */}
      <button className="btn" onClick={onBack} style={{ marginBottom: "1.5rem" }}>
        ← Back to Dashboard
      </button>

      <div className="card" style={{ marginBottom: 16, padding: "1.5rem 2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span className={`badge ${finding.severity}`}>{finding.severity}</span>
              <span style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
                {finding.rule} · {finding.resource_type}
              </span>
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>
              {finding.title}
            </h2>
            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              <span style={{ color: sc }}>⬡ {finding.resource_name}</span>
              &nbsp;·&nbsp;{finding.environment} · Owner: {finding.owner}
            </div>
          </div>

          {/* Risk Score Ring */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, marginLeft: 24 }}>
            <svg width="56" height="56" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--bg-3)" strokeWidth="5" />
              <circle
                cx="28" cy="28" r="22" fill="none"
                stroke={riskScore >= 80 ? "#ef4444" : riskScore >= 50 ? "#f97316" : "#eab308"}
                strokeWidth="5"
                strokeDasharray={`${(riskScore / 100) * circumference} ${circumference}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 1s ease" }}
              />
            </svg>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", marginTop: -48, marginBottom: 30, zIndex: 1, position: "relative", textAlign: "center", lineHeight: "56px" }}>
              {riskScore}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-secondary)", letterSpacing: 1, textTransform: "uppercase" }}>Risk score</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {["overview", "ai-analysis", "remediation"].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}
            style={{ textTransform: "capitalize" }}>
            {t === "ai-analysis" ? "⬡ AI Analysis" : t === "remediation" ? "🔧 Fix" : "Overview"}
            {t === "remediation" && remediationDone && <span style={{ marginLeft: 5, color: "var(--low)" }}>✓</span>}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div className="card">
            <div className="section-title">Description</div>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>{finding.description}</p>
          </div>
          <div className="card">
            <div className="section-title">Attack vector</div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{ fontSize: 20 }}>⚡</span>
              <p style={{ fontSize: 13, color: sc, lineHeight: 1.7 }}>{finding.attack_vector}</p>
            </div>
          </div>
          <div className="card" style={{ gridColumn: "span 2" }}>
            <div className="section-title">Quick remediation hint</div>
            <div className="code-block">{finding.remediation_hint}</div>
          </div>
        </div>
      )}

      {/* AI ANALYSIS TAB */}
      {tab === "ai-analysis" && (
        <div>
          {aiLoading ? (
            <div className="card" style={{ display: "flex", alignItems: "center", gap: 12, padding: "2rem" }}>
              <span className="spinner"></span>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>AI Agent analyzing misconfiguration...</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  Running Analyzer → Risk → Fix Generator → Policy agents
                </div>
              </div>
            </div>
          ) : ai?.ai_analysis ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Risk explanation */}
              <div className="card" style={{ borderColor: `${sc}33`, borderLeftWidth: 3, borderLeftColor: sc }}>
                <div className="section-title">AI risk explanation</div>
                <p style={{ fontSize: 13, lineHeight: 1.8, color: "var(--text-secondary)" }}>
                  {ai.ai_analysis.ai_risk_explanation}
                </p>
              </div>

              {/* Attack scenario */}
              <div className="card" style={{ borderColor: "rgba(239,68,68,0.2)" }}>
                <div className="section-title">Attack scenario</div>
                <pre style={{ fontSize: 12, color: "#fca5a5", lineHeight: 1.8, whiteSpace: "pre-wrap", fontFamily: "var(--font-mono)" }}>
                  {ai.ai_analysis.attack_scenario}
                </pre>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* Risk factors */}
                <div className="card">
                  <div className="section-title">Risk factors</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {(ai.ai_analysis.risk_factors || []).map((f, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                        <span style={{ color: sc }}>▸</span>
                        <span style={{ color: "var(--text-secondary)" }}>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compliance */}
                <div className="card">
                  <div className="section-title">Compliance violations</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(ai.ai_analysis.compliance_violations || []).map((c, i) => (
                      <span key={i} style={{
                        padding: "3px 8px",
                        background: "var(--high-bg)",
                        border: "1px solid rgba(249,115,22,0.3)",
                        borderRadius: 4,
                        fontSize: 11,
                        color: "var(--high)",
                        fontFamily: "var(--font-mono)"
                      }}>{c}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Business impact */}
              <div className="card" style={{ background: "rgba(239,68,68,0.05)", borderColor: "rgba(239,68,68,0.2)" }}>
                <div className="section-title">Business impact</div>
                <p style={{ fontSize: 13, color: "#fca5a5" }}>{ai.ai_analysis.business_impact}</p>
              </div>

              {/* Priority action */}
              <div className="card" style={{ background: "rgba(59,130,246,0.05)", borderColor: "rgba(59,130,246,0.3)" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ fontSize: 20, marginTop: 2 }}>🎯</span>
                  <div>
                    <div className="section-title">Priority action (next 5 minutes)</div>
                    <p style={{ fontSize: 13, color: "var(--accent)", lineHeight: 1.7, fontWeight: 600 }}>
                      {ai.ai_analysis.priority_action}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn btn-primary" onClick={() => setTab("remediation")}>
                  View Fix Suggestions →
                </button>
                <button className="btn" onClick={fetchAI}>
                  ↺ Re-analyze
                </button>
              </div>
            </div>
          ) : (
            <div className="card" style={{ color: "var(--text-secondary)", fontSize: 13, textAlign: "center", padding: "2rem" }}>
              Could not load AI analysis. Make sure the backend is running and your API key is set.
            </div>
          )}
        </div>
      )}

      {/* REMEDIATION TAB */}
      {tab === "remediation" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {ai?.ai_analysis ? (
            <>
              <div className="card">
                <div className="section-title">Terraform fix</div>
                <div className="code-block">{ai.ai_analysis.terraform_fix}</div>
              </div>
              <div className="card">
                <div className="section-title">AWS CLI fix</div>
                <div className="code-block">{ai.ai_analysis.cli_fix}</div>
              </div>
            </>
          ) : (
            <div className="card" style={{ color: "var(--text-secondary)", fontSize: 13 }}>
              Run AI analysis first to get specific fix suggestions.
            </div>
          )}

          {/* Auto-remediation simulation */}
          <div className="card" style={{ borderColor: remediationDone ? "rgba(34,197,94,0.3)" : "var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <div className="section-title" style={{ margin: 0, marginBottom: 4 }}>Auto-remediation</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  Simulated — would call AWS API with approval workflow in production
                </div>
              </div>
              <button
                className={remediationDone ? "btn" : "btn btn-danger"}
                onClick={applyRemediation}
                disabled={remediating || remediationDone}
              >
                {remediating ? <><span className="spinner"></span> Applying...</> :
                 remediationDone ? "✓ Applied" : "⚡ Apply Fix"}
              </button>
            </div>

            {remediation && (
              <div>
                <div style={{ fontSize: 12, color: "var(--low)", marginBottom: 12 }}>
                  ✓ {remediation.message}
                </div>
                <div className="diff-grid">
                  <div className="diff-before">
                    <div className="diff-label">Before (vulnerable)</div>
                    <div className="code-block">{remediation.before}</div>
                  </div>
                  <div className="diff-after">
                    <div className="diff-label">After (fixed)</div>
                    <div className="code-block">{remediation.after}</div>
                  </div>
                </div>
                <div style={{ marginTop: 10, fontSize: 11, color: "var(--text-secondary)", fontStyle: "italic" }}>
                  Note: {remediation.note}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}