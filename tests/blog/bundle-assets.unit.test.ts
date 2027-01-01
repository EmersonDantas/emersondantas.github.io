import test from "node:test"
import assert from "node:assert/strict"
import { prepareSearchScript } from "../../scripts/bundle-assets.mjs"

test("prepareSearchScript runs the nav handler once the script loads", () => {
  const out = prepareSearchScript('async function xu(){}document.addEventListener("nav",xu);')
  assert.match(out, /export const ready = xu\(\);/)
})

test("prepareSearchScript fails when the plugin no longer has one nav listener", () => {
  assert.throws(() => prepareSearchScript("const a = 1"), /expected 1 nav listener, found 0/)
})
