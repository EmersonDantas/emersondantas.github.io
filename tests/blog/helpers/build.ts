import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, readdirSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

export const FIXTURES = path.join("tests", "fixtures", "content")

let out: string | undefined

/** Builds the fixture site once per test process, with the same script production uses. */
export function builtSite(): string {
  if (out) return out
  const dir = path.join(mkdtempSync(path.join(tmpdir(), "blog-site-")), "public")
  const r = spawnSync("node", ["scripts/build-site.mjs", FIXTURES, dir], { encoding: "utf8" })
  if (r.status !== 0) throw new Error(`build failed:\n${r.stdout}\n${r.stderr}`)
  out = dir
  return dir
}

export function read(rel: string): string {
  return readFileSync(path.join(builtSite(), rel), "utf8")
}

export function exists(rel: string): boolean {
  return existsSync(path.join(builtSite(), rel))
}

/** Every text file of the built site, relative path to content. */
export function allTextFiles(): Map<string, string> {
  const root = builtSite()
  const files = new Map<string, string>()
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name)
      if (e.isDirectory()) walk(full)
      else if (/\.(html|xml|json|js|css|txt)$/.test(e.name) || e.name === "CNAME")
        files.set(path.relative(root, full), readFileSync(full, "utf8"))
    }
  }
  walk(root)
  return files
}
