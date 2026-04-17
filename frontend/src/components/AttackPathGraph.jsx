// src/components/AttackPathGraph.jsx
export default function AttackPathGraph() {
  return (
    <div className="card" style={{ marginBottom: "2rem" }}>
      <div className="section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ color: "#a855f7" }}>↗️</span>
        ATTACK PATH VISUALIZATION
      </div>
      
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: "800px", margin: "2rem auto" }}>
        {/* Node 1 */}
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 64, height: 64, background: "rgba(239, 68, 68, 0.15)", border: "2px solid #ef4444", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto" }}>
            🪣
          </div>
          <p style={{ marginTop: 12, fontSize: 13, color: "#ef4444", fontWeight: 600 }}>Public S3 Bucket</p>
        </div>

        <div style={{ flex: 1, height: 3, background: "linear-gradient(to right, #ef4444, #a855f7)", position: "relative", margin: "0 20px" }}>
          <span style={{ position: "absolute", top: -12, color: "#a855f7", fontSize: 24 }}>→</span>
        </div>

        {/* Node 2 */}
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 64, height: 64, background: "rgba(168, 85, 247, 0.15)", border: "2px solid #a855f7", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto" }}>
            🔑
          </div>
          <p style={{ marginTop: 12, fontSize: 13, color: "#a855f7", fontWeight: 600 }}>Over-permissive IAM</p>
        </div>

        <div style={{ flex: 1, height: 3, background: "linear-gradient(to right, #a855f7, #f59e0b)", position: "relative", margin: "0 20px" }}>
          <span style={{ position: "absolute", top: -12, color: "#a855f7", fontSize: 24 }}>→</span>
        </div>

        {/* Node 3 */}
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 64, height: 64, background: "rgba(245, 158, 11, 0.15)", border: "2px solid #f59e0b", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto" }}>
            🖥️
          </div>
          <p style={{ marginTop: 12, fontSize: 13, color: "#f59e0b", fontWeight: 600 }}>Full Account Takeover</p>
        </div>
      </div>

      <p style={{ textAlign: "center", fontSize: 13, color: "#f87171", marginTop: 8 }}>
        2-hop path • High business impact
      </p>
    </div>
  );
}