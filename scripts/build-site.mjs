// Builds the site: <contentRoot>/pt into <outDir>, and <contentRoot>/en into <outDir>/en.
// Usage: node scripts/build-site.mjs <contentRoot> <outDir>
import { spawnSync } from "node:child_process"
import { existsSync, renameSync, rmSync } from "node:fs"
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

// `quartz build -o` empties its output folder, so EN is built beside PT and moved in after.
const enOut = `${outDir}-en`
quartzBuild(["-C", "quartz.config.en.yaml", "-d", path.join(contentRoot, "en"), "-o", enOut])
rmSync(path.join(outDir, "en"), { recursive: true, force: true })
renameSync(enOut, path.join(outDir, "en"))
if (!existsSync(path.join(outDir, "en", "index.html"))) {
  console.error("EN build produced no index.html")
  process.exit(1)
}
