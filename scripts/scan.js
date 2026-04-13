const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const TARGETS = ["src", "tests", "scripts"];
const BAD_PATTERNS = [
  /api[_-]?key\s*[:=]\s*["'][^"']+["']/i,
  /secret\s*[:=]\s*["'][^"']+["']/i,
  /private[_-]?key\s*[:=]\s*["'][^"']+["']/i
];

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, files);
    else if (full.endsWith(".js") || full.endsWith(".md")) files.push(full);
  }
  return files;
}

let issues = [];
for (const target of TARGETS) {
  for (const file of walk(path.join(ROOT, target))) {
    const content = fs.readFileSync(file, "utf-8");
    BAD_PATTERNS.forEach((re) => {
      if (re.test(content)) issues.push(`${file}: pattern ${re}`);
    });
  }
}

if (issues.length) {
  console.error("Scan failed:\n" + issues.join("\n"));
  process.exit(1);
}

console.log("scan ok: no obvious hardcoded secrets in src/tests/scripts");
