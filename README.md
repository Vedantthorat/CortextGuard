# ⬡ CortextGuard — AI-Powered Cloud Security Scanner

> Agentic AI that detects, analyzes, and remediates cloud misconfigurations in real-time.

---

## 🚀 Quick Start (5 minutes)

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Set your Anthropic API key (needed for AI analysis):
```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

Start the server:
```bash
uvicorn main:app --reload --port 8000
```

API is now at: http://localhost:8000

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Dashboard is now at: http://localhost:5173

---

## 🏗 Architecture

```
Cloud Configs (mock JSON)
        ↓
Rule-Based Detection Engine
  ├── CIS Benchmark checks
  ├── OWASP best practices
  └── Custom org policies
        ↓
Agentic AI Layer (Claude API)
  ├── Analyzer Agent   → explains WHY it's dangerous
  ├── Risk Agent       → scores severity in context
  ├── Fix Generator    → Terraform + CLI remediation
  └── Policy Agent     → compliance mapping
        ↓
Risk Prioritization (Critical → High → Medium)
        ↓
React Dashboard + Auto-Remediation Simulation
```

---

## 📁 Project Structure

```
cortextguard/
├── backend/
│   ├── main.py                    ← FastAPI server
│   ├── requirements.txt
│   ├── detectors/
│   │   ├── rules.py               ← Rule-based detection (CIS, OWASP)
│   │   └── ai_agent.py            ← Claude AI agent pipeline
│   └── data/mock_configs/
│       ├── iam_policies.json      ← Sample IAM configs
│       ├── s3_buckets.json        ← Sample S3 configs
│       └── security_groups.json  ← Sample network configs
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx                ← Root + routing
        ├── App.css                ← Dark cybersecurity theme
        ├── pages/
        │   ├── Dashboard.jsx      ← Main dashboard + charts
        │   └── FindingDetail.jsx  ← AI analysis + remediation
        └── components/
            ├── FindingCard.jsx    ← Finding list item
            └── StatCard.jsx      ← Metric card
```

---

## 🎯 Demo Script (for judges)

1. **Open dashboard** → show 9 resources scanned, X critical issues
2. **Click "Run Scan"** → watch it re-scan and sort by risk score
3. **Click a Critical finding** (e.g., "Public S3 bucket with sensitive data")
4. **AI Analysis tab** → show Claude explaining the attack vector live
5. **Remediation tab** → show Terraform fix + CLI commands
6. **Click "Apply Fix"** → show before/after config diff

**Key talking points:**
- "Unlike Checkov or tfsec, we don't just flag issues — we explain WHY they're dangerous in business terms"
- "Our AI agents reason about context: a public S3 bucket with customer PII is 10x riskier than one with static assets"
- "Remediation is explainable — not a black box"

---

## 🔑 Key Differentiators

| Feature | Traditional Scanners | CortextGuard |
|---------|---------------------|--------------|
| Detection | Rule-based only | Rules + AI semantic analysis |
| Risk scoring | Static CVSS | Context-aware (env, data sensitivity, exposure) |
| Remediation | Generic docs | AI-generated Terraform + CLI specific to your config |
| Explanation | Error codes | Business impact + attack scenarios |
| Learning | None | Continuous (logs feedback) |

---

## 🛠 Tech Stack

- **Backend**: Python, FastAPI, httpx
- **AI**: Claude claude-sonnet-4-20250514 (Anthropic API)
- **Frontend**: React 18, Vite, Recharts
- **Data**: Mock JSON (swap with real AWS SDK calls)