import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import YAML from "yaml"

const wf = YAML.parse(readFileSync(".github/workflows/site.yml", "utf8"))
const steps: { run?: string; uses?: string }[] = wf.jobs.build.steps

test("PUB-03 a pull request to master runs the build and tests", () => {
  assert.deepEqual(wf.on.pull_request.branches, ["master"])
  assert.ok(steps.some((s) => s.run === "npm run blog:check"))
  assert.ok(steps.some((s) => s.run === "npm run blog:build"))
  assert.equal(wf.jobs.build.if, undefined)
})

test("PUB-03 the build job never deploys", () => {
  assert.ok(!steps.some((s) => s.uses?.startsWith("actions/deploy-pages")))
})

test("PUB-04 deploy runs only on a push to master", () => {
  assert.deepEqual(Object.keys(wf.on).sort(), ["pull_request", "push"])
  assert.deepEqual(wf.on.push.branches, ["master"])
  assert.equal(wf.jobs.deploy.if, "github.event_name == 'push' && github.ref == 'refs/heads/master'")
  const deployers = Object.entries<any>(wf.jobs).filter(([, j]) =>
    j.steps.some((s: any) => s.uses?.startsWith("actions/deploy-pages")),
  )
  assert.deepEqual(deployers.map(([n]) => n), ["deploy"])
})

test("PUB-04 a pull request run never cancels a pending deploy", () => {
  assert.equal(wf.concurrency, undefined)
  assert.deepEqual(wf.jobs.deploy.concurrency, { group: "pages", "cancel-in-progress": false })
})

test("PUB-05 deploy waits for a green build that runs checks before uploading", () => {
  assert.equal(wf.jobs.deploy.needs, "build")
  const idx = (pred: (s: any) => boolean) => steps.findIndex(pred)
  const check = idx((s) => s.run === "npm run blog:check")
  const build = idx((s) => s.run === "npm run blog:build")
  const upload = idx((s) => s.uses?.startsWith("actions/upload-pages-artifact"))
  assert.ok(check >= 0 && check < build && build < upload)
  assert.ok(!steps.some((s: any) => s["continue-on-error"]))
})

test("PUB-03 the pull request build job holds no permission to publish", () => {
  assert.deepEqual(wf.permissions, { contents: "read" })
  assert.equal(wf.jobs.build.permissions, undefined)
  assert.deepEqual(wf.jobs.deploy.permissions, { pages: "write", "id-token": "write" })
})
