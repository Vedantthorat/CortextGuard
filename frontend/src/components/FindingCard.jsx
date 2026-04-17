const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e"
};

const RESOURCE_ICONS = {
  "S3 Bucket": "🪣",
  "IAM Policy": "🔑",
  "Security Group": "🛡"
};

export default function FindingCard({ finding, index, onClick }) {
  const sc = SEVERITY_COLORS[finding.severity] || "#64748b";
  const icon = RESOURCE_ICONS[finding.resource_type] || "⬡";

  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "1rem 1.5rem",
        borderBottom: "1px solid var(--border)",
        cursor: "pointer",
        transition: "background 0.15s",
        animation: `fadeIn 0.3s ease ${index * 0.05}s both`
      }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-2)"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      {/* Severity indicator */}
      <div style={{
        width: 3,
        height: 44,
        borderRadius: 3,
        background: sc,
        flexShrink: 0,
        boxShadow: `0 0 8px ${sc}66`
      }} />

      {/* Icon */}
      <div style={{ fontSize: 18, flexShrink: 0 }}>{icon}</div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
          <span className={`badge ${finding.severity}`}>{finding.severity}</span>
          <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{finding.resource_type}</span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>·</span>
          <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{finding.environment}</span>
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {finding.title}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {finding.resource_name} · {finding.attack_vector}
        </div>
      </div>

      {/* Risk score */}
      <div style={{ flexShrink: 0, textAlign: "right" }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: sc, fontFamily: "var(--font-display)" }}>
          {finding.local_risk_score}
        </div>
        <div style={{ fontSize: 9, color: "var(--text-secondary)", letterSpacing: 1, textTransform: "uppercase" }}>Risk</div>
      </div>

      <div style={{ color: "var(--text-muted)", fontSize: 14, flexShrink: 0 }}>›</div>
    </div>
  );
}

// Inject keyframes once
const style = document.createElement("style");
style.textContent = `@keyframes fadeIn { from { opacity:0; transform: translateX(-8px); } to { opacity:1; transform: translateX(0); } }`;
document.head.appendChild(style);