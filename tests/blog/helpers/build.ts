import { spawnSync } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, readdirSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

export const FIXTURES = path.join("tests", "fixtures", "content")

let out: string | undefined

/**
 * Content root for tests: the production pages of each language (home, about, tag stubs,
 * assets) with the fixture posts in place of the real ones, so assertions do not depend on
 * what the editorial team publishes.
 */
export function testContentRoot(base: string): string {
  const root = path.join(base, "content")
  for (const lang of readdirSync("content")) {
    cpSync(path.join("content", lang), path.join(root, lang), {
      recursive: true,
      filter: (src) => !src.startsWith(path.join("content", lang, "posts")),
    })
    const posts = path.join(FIXTURES, lang, "posts")
    if (existsSync(posts)) cpSync(posts, path.join(root, lang, "posts"), { recursive: true })
  }
  return root
}

/** Builds a site from a content root, with the same script production uses. */
export function buildSite(contentRoot: string, outDir: string): void {
  const r = spawnSync("node", ["scripts/build-site.mjs", contentRoot, outDir], { encoding: "utf8" })
  if (r.status !== 0) throw new Error(`build failed:\n${r.stdout}\n${r.stderr}`)
}

/** Builds the test site once per test process, with the same script production uses. */
export function builtSite(): string {
  if (out) return out
  const base = mkdtempSync(path.join(tmpdir(), "blog-site-"))
  const dir = path.join(base, "public")
  buildSite(testContentRoot(base), dir)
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
