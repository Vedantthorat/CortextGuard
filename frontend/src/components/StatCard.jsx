export default function StatCard({ label, value, icon, color, glow }) {
  return (
    <div className="card" style={{
      borderColor: glow ? `${color}33` : "var(--border)",
      boxShadow: glow ? `0 0 24px ${color}18` : "none",
      position: "relative",
      overflow: "hidden"
    }}>
      {glow && (
        <div style={{
          position: "absolute", top: -20, right: -20,
          width: 80, height: 80,
          background: `radial-gradient(circle, ${color}22, transparent 70%)`,
          borderRadius: "50%"
        }} />
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, color: "var(--text-secondary)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
            {label}
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color, fontFamily: "var(--font-display)", lineHeight: 1 }}>
            {value ?? "—"}
          </div>
        </div>
        <span style={{ fontSize: 20, opacity: 0.6 }}>{icon}</span>
      </div>
    </div>
  );
}