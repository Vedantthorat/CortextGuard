"""
Rule-based misconfiguration detection engine.
Checks CIS benchmarks and OWASP best practices.
"""
from typing import List, Dict, Any
import json


def check_iam_policies(policies: List[Dict]) -> List[Dict]:
    findings = []
    for policy in policies:
        statements = policy.get("policy", {}).get("Statement", [])
        for stmt in statements:
            if stmt.get("Effect") == "Allow":
                action = stmt.get("Action", "")
                resource = stmt.get("Resource", "")
                principal = stmt.get("Principal", None)

                # Wildcard admin access
                if action == "*" and resource == "*":
                    findings.append({
                        "id": f"FIND-{policy['id']}-WILDCARD-ADMIN",
                        "resource_id": policy["id"],
                        "resource_name": policy["name"],
                        "resource_type": "IAM Policy",
                        "environment": policy["environment"],
                        "owner": policy["owner"],
                        "rule": "CIS-IAM-001",
                        "title": "Wildcard admin IAM policy",
                        "description": f"Policy '{policy['name']}' grants Action:* on Resource:* — full AWS admin access.",
                        "severity": "critical",
                        "exposure": "high",
                        "remediation_hint": "Apply least-privilege: restrict actions to only what's needed.",
                        "attack_vector": "Privilege escalation → full AWS account takeover"
                    })

                # Public principal on S3 actions
                if principal == "*" and "s3" in str(action).lower():
                    findings.append({
                        "id": f"FIND-{policy['id']}-PUBLIC-PRINCIPAL",
                        "resource_id": policy["id"],
                        "resource_name": policy["name"],
                        "resource_type": "IAM Policy",
                        "environment": policy["environment"],
                        "owner": policy["owner"],
                        "rule": "CIS-IAM-002",
                        "title": "IAM policy with public principal on S3",
                        "description": f"Policy '{policy['name']}' allows ANY principal (*) to perform S3 actions.",
                        "severity": "high",
                        "exposure": "high",
                        "remediation_hint": "Remove Principal:* or restrict to specific AWS account/role ARNs.",
                        "attack_vector": "Unauthenticated data access → data exfiltration"
                    })
    return findings


def check_s3_buckets(buckets: List[Dict]) -> List[Dict]:
    findings = []
    for bucket in buckets:
        issues = []

        # Public + sensitive data (critical combo)
        if not bucket.get("public_access_blocked") and bucket.get("contains_sensitive_data"):
            issues.append({
                "rule": "CIS-S3-001",
                "title": "Public S3 bucket with sensitive data",
                "description": f"Bucket '{bucket['name']}' is publicly accessible and contains: {', '.join(bucket.get('data_tags', []))}.",
                "severity": "critical",
                "exposure": "public",
                "attack_vector": "Direct internet access → sensitive data exfiltration",
                "remediation_hint": "Enable 'Block All Public Access' immediately. Move sensitive data behind IAM policies."
            })

        # Public write access
        if bucket.get("acl") == "public-read-write":
            issues.append({
                "rule": "CIS-S3-002",
                "title": "S3 bucket allows public write",
                "description": f"Bucket '{bucket['name']}' ACL is public-read-write — anyone can upload or delete objects.",
                "severity": "critical",
                "exposure": "public",
                "attack_vector": "Malware hosting, data tampering, or bucket takeover",
                "remediation_hint": "Set ACL to private. Use pre-signed URLs for authorized uploads."
            })

        # No encryption on sensitive bucket
        if not bucket.get("encryption_enabled") and bucket.get("sensitivity") in ["critical", "high"]:
            issues.append({
                "rule": "CIS-S3-003",
                "title": "Sensitive S3 bucket without encryption",
                "description": f"Bucket '{bucket['name']}' has no server-side encryption on {bucket['sensitivity']}-sensitivity data.",
                "severity": "high",
                "exposure": "internal",
                "attack_vector": "Data exposure if bucket is compromised or access logs are leaked",
                "remediation_hint": "Enable SSE-KMS encryption on the bucket."
            })

        for issue in issues:
            findings.append({
                "id": f"FIND-{bucket['id']}-{issue['rule']}",
                "resource_id": bucket["id"],
                "resource_name": bucket["name"],
                "resource_type": "S3 Bucket",
                "environment": bucket["environment"],
                "owner": bucket["owner"],
                **issue
            })
    return findings


def check_security_groups(sgs: List[Dict]) -> List[Dict]:
    findings = []
    DANGEROUS_PORTS = {
        22: ("SSH", "Remote code execution / brute-force entry point"),
        3306: ("MySQL", "Direct database access from internet"),
        5432: ("PostgreSQL", "Direct database access from internet"),
        6379: ("Redis", "Unauthenticated cache/session data access"),
        27017: ("MongoDB", "Direct database access from internet"),
    }

    for sg in sgs:
        for rule in sg.get("inbound_rules", []):
            source = rule.get("source", "")
            port = rule.get("port")

            if source in ["0.0.0.0/0", "::/0"]:
                if port in DANGEROUS_PORTS:
                    service, vector = DANGEROUS_PORTS[port]
                    severity = "critical" if sg["sensitivity"] in ["critical", "high"] else "high"
                    findings.append({
                        "id": f"FIND-{sg['id']}-PORT-{port}",
                        "resource_id": sg["id"],
                        "resource_name": sg["name"],
                        "resource_type": "Security Group",
                        "environment": sg["environment"],
                        "owner": sg["owner"],
                        "rule": "CIS-SG-001",
                        "title": f"Port {port} ({service}) open to internet",
                        "description": f"Security group '{sg['name']}' allows inbound {service} (port {port}) from 0.0.0.0/0 — entire internet.",
                        "severity": severity,
                        "exposure": "public",
                        "attack_vector": vector,
                        "remediation_hint": f"Restrict port {port} to specific IP ranges (VPN CIDR, office IPs). Use bastion host for SSH."
                    })
    return findings


def run_all_checks(configs: Dict[str, Any]) -> List[Dict]:
    """Run all rule-based checks and return combined findings."""
    findings = []
    findings.extend(check_iam_policies(configs.get("iam_policies", [])))
    findings.extend(check_s3_buckets(configs.get("s3_buckets", [])))
    findings.extend(check_security_groups(configs.get("security_groups", [])))
    return findings