"""
CortextGuard Backend - FastAPI server
Run: uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import json
import os
from pathlib import Path
from detectors.rules import run_all_checks
from detectors.ai_agent import analyze_finding, compute_risk_score

app = FastAPI(title="CortextGuard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_DIR = Path(__file__).parent / "data" / "mock_configs"

def load_configs():
    configs = {}
    for fname in ["iam_policies.json", "s3_buckets.json", "security_groups.json"]:
        key = fname.replace(".json", "")
        with open(DATA_DIR / fname) as f:
            configs[key] = json.load(f)
    return configs

# Cache findings in memory for demo speed
_findings_cache = []
_ai_cache = {}


@app.get("/")
def root():
    return {"status": "CortextGuard API running", "version": "1.0.0"}


@app.get("/api/scan")
def run_scan():
    """Run all rule-based checks and return raw findings."""
    global _findings_cache
    configs = load_configs()
    findings = run_all_checks(configs)

    # Add local risk scores
    for f in findings:
        f["local_risk_score"] = compute_risk_score(f)

    # Sort by risk score desc
    findings.sort(key=lambda x: x["local_risk_score"], reverse=True)
    _findings_cache = findings

    return {
        "total": len(findings),
        "critical": sum(1 for f in findings if f["severity"] == "critical"),
        "high": sum(1 for f in findings if f["severity"] == "high"),
        "medium": sum(1 for f in findings if f["severity"] == "medium"),
        "findings": findings
    }


@app.get("/api/findings/{finding_id}/analyze")
async def analyze_single(finding_id: str):
    """Run AI agent analysis on a specific finding."""
    global _findings_cache, _ai_cache

    # Return cached result if available
    if finding_id in _ai_cache:
        return _ai_cache[finding_id]

    if not _findings_cache:
        run_scan()

    finding = next((f for f in _findings_cache if f["id"] == finding_id), None)
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")

    result = await analyze_finding(finding)
    _ai_cache[finding_id] = result
    return result


@app.get("/api/dashboard/stats")
def dashboard_stats():
    """Return summary stats for the dashboard."""
    if not _findings_cache:
        run_scan()

    findings = _findings_cache
    severity_breakdown = {
        "critical": sum(1 for f in findings if f["severity"] == "critical"),
        "high": sum(1 for f in findings if f["severity"] == "high"),
        "medium": sum(1 for f in findings if f["severity"] == "medium"),
        "low": sum(1 for f in findings if f["severity"] == "low"),
    }

    exposure_breakdown = {
        "public": sum(1 for f in findings if f.get("exposure") == "public"),
        "internal": sum(1 for f in findings if f.get("exposure") == "internal"),
    }

    env_breakdown = {
        "production": sum(1 for f in findings if f["environment"] == "production"),
        "staging": sum(1 for f in findings if f["environment"] == "staging"),
        "development": sum(1 for f in findings if f["environment"] == "development"),
    }

    return {
        "total_findings": len(findings),
        "resources_scanned": 9,
        "severity_breakdown": severity_breakdown,
        "exposure_breakdown": exposure_breakdown,
        "environment_breakdown": env_breakdown,
        "top_findings": findings[:3],
        "risk_score_avg": int(sum(f["local_risk_score"] for f in findings) / max(len(findings), 1))
    }


@app.post("/api/remediate/{finding_id}")
def simulate_remediation(finding_id: str):
    """Simulate auto-remediation (demo mode - no actual AWS calls)."""
    finding = next((f for f in _findings_cache if f["id"] == finding_id), None)
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")

    before_after = {
        "s3_bucket": {
            "before": '{\n  "PublicAccessBlockConfiguration": {\n    "BlockPublicAcls": false,\n    "BlockPublicPolicy": false\n  }\n}',
            "after": '{\n  "PublicAccessBlockConfiguration": {\n    "BlockPublicAcls": true,\n    "BlockPublicPolicy": true,\n    "IgnorePublicAcls": true,\n    "RestrictPublicBuckets": true\n  }\n}'
        },
        "security_group": {
            "before": '{\n  "IpProtocol": "tcp",\n  "FromPort": 22,\n  "CidrIp": "0.0.0.0/0"\n}',
            "after": '{\n  "IpProtocol": "tcp",\n  "FromPort": 22,\n  "CidrIp": "10.0.0.0/8"\n}'
        },
        "iam_policy": {
            "before": '{\n  "Action": "*",\n  "Resource": "*",\n  "Effect": "Allow"\n}',
            "after": '{\n  "Action": [\n    "s3:GetObject",\n    "s3:PutObject"\n  ],\n  "Resource": "arn:aws:s3:::specific-bucket/*",\n  "Effect": "Allow"\n}'
        }
    }

    rtype = finding["resource_type"].lower().replace(" ", "_")
    diff = before_after.get(rtype, before_after["iam_policy"])

    return {
        "status": "simulated",
        "finding_id": finding_id,
        "message": f"Remediation applied to {finding['resource_name']}",
        "before": diff["before"],
        "after": diff["after"],
        "note": "This is a demo simulation. In production, this would call AWS APIs with approval workflow."
    }