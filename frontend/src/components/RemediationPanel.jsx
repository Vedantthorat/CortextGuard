// src/components/RemediationPanel.jsx
export default function RemediationPanel({ issue }) {
  const terraformFix = `resource "aws_s3_bucket_public_access_block" "fix" {
  bucket = "${issue.resource || 'your-bucket'}"
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("✅ Copied to clipboard!");
  };

  return (
    <div className="bg-[#111] border border-emerald-500/30 rounded-2xl p-6 mt-6">
      <h3 className="text-emerald-400 font-semibold text-lg mb-4">🛠️ Recommended Remediation</h3>
      
      <div className="space-y-6">
        <div>
          <p className="text-sm text-gray-400 mb-2">Terraform Patch</p>
          <pre className="bg-black p-4 rounded-xl text-xs overflow-auto text-emerald-300">{terraformFix}</pre>
          <button
            onClick={() => copyToClipboard(terraformFix)}
            className="mt-3 text-xs bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg"
          >
            Copy Terraform
          </button>
        </div>

        <div>
          <p className="text-sm text-gray-400 mb-2">CLI Command</p>
          <code className="block bg-black p-4 rounded-xl text-orange-300">
            aws s3api put-bucket-policy --bucket YOUR-BUCKET --policy file://fix-policy.json
          </code>
          <button
            onClick={() => copyToClipboard("aws s3api put-bucket-policy ...")}
            className="mt-3 text-xs bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded-lg"
          >
            Copy CLI
          </button>
        </div>
      </div>
    </div>
  );
}