"""
AI Agent layer - Uses Claude to semantically analyze misconfigurations,
generate risk scores, and produce actionable remediation suggestions.
"""
import httpx
import json
from typing import Dict, Any


ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"
MODEL = "claude-sonnet-4-20250514"


async def analyze_finding(finding: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent pipeline: Analyzer → Risk → Fix Generator → Policy
    All in one LLM call for hackathon speed.
    """
    prompt = f"""You are CortextGuard's AI security analyst. Analyze this cloud misconfiguration finding.

FINDING:
- Title: {finding['title']}
- Resource: {finding['resource_name']} ({finding['resource_type']})
- Environment: {finding['environment']}
- Description: {finding['description']}
- Attack vector: {finding['attack_vector']}
- Current severity: {finding['severity']}
- Remediation hint: {finding['remediation_hint']}

Respond ONLY with valid JSON (no markdown, no explanation outside JSON):
{{
  "ai_risk_explanation": "2-3 sentence explanation of WHY this is dangerous, written for a developer audience. Be specific and scary-accurate.",
  "attack_scenario": "A concrete step-by-step scenario of how an attacker would exploit this RIGHT NOW. Max 4 steps.",
  "risk_score": <integer 1-100>,
  "risk_factors": ["factor1", "factor2", "factor3"],
  "terraform_fix": "Complete Terraform resource block that fixes this issue",
  "cli_fix": "Exact AWS CLI command(s) to fix this immediately",
  "compliance_violations": ["SOC2-CC6.1", "ISO27001-A.9.4", "CIS-AWS-1.x"],
  "business_impact": "One sentence on business/financial impact if exploited",
  "priority_action": "The single most important thing to do in the next 5 minutes"
}}"""

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            ANTHROPIC_API_URL,
            headers={"Content-Type": "application/json"},
            json={
                "model": MODEL,
                "max_tokens": 1000,
                "messages": [{"role": "user", "content": prompt}]
            }
        )
        data = response.json()

    raw_text = ""
    for block in data.get("content", []):
        if block.get("type") == "text":
            raw_text += block["text"]

    # Clean and parse JSON
    clean = raw_text.strip()
    if clean.startswith("```"):
        clean = clean.split("```")[1]
        if clean.startswith("json"):
            clean = clean[4:]
    clean = clean.strip().rstrip("```").strip()

    try:
        ai_result = json.loads(clean)
    except Exception:
        ai_result = {
            "ai_risk_explanation": raw_text[:500],
            "attack_scenario": "Could not parse AI response.",
            "risk_score": 75,
            "risk_factors": ["parsing error"],
            "terraform_fix": "# See remediation_hint",
            "cli_fix": "# See remediation_hint",
            "compliance_violations": [],
            "business_impact": "Unknown",
            "priority_action": finding.get("remediation_hint", "Review immediately")
        }

    return {**finding, "ai_analysis": ai_result}


def compute_risk_score(finding: Dict) -> int:
    """Fast local risk score without LLM (used for initial sort)."""
    score = 0
    severity_scores = {"critical": 40, "high": 25, "medium": 15, "low": 5}
    exposure_scores = {"public": 30, "high": 20, "internal": 10, "low": 5}
    env_scores = {"production": 20, "staging": 10, "development": 5}

    score += severity_scores.get(finding.get("severity", "low"), 5)
    score += exposure_scores.get(finding.get("exposure", "low"), 5)
    score += env_scores.get(finding.get("environment", "development"), 5)
    return min(score, 100)