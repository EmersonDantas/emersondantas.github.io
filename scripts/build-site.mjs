// Builds the site from <contentRoot>/pt into <outDir>.
// Usage: node scripts/build-site.mjs <contentRoot> <outDir>
import { spawnSync } from "node:child_process"
import path from "node:path"

const [contentRoot, outDir] = process.argv.slice(2)
if (!contentRoot || !outDir) {
  console.error("usage: node scripts/build-site.mjs <contentRoot> <outDir>")
  process.exit(2)
}

function quartzBuild(args) {
  const r = spawnSync("npx", ["quartz", "build", ...args], { stdio: "inherit" })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

quartzBuild(["-d", path.join(contentRoot, "pt"), "-o", outDir])
