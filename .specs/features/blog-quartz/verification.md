# Blog Quartz verification

verified_sha: c848cf3ee704e83529da122db72737634a41c347
fix_pass_sha: a6e60a9755a3eb889a002c641ce1e703386a079a
**Verdict**: FAIL
**Proofs**: `proofs.md` at d4221f7
**Verifier**: independent sub-agent (author != verifier)

## Findings

| Finding | Probe | Fix | Closed |
| --- | --- | --- | --- |
| A published page links to a draft through `translation` when the draft is marked `draft: "true"` (N2, PUB-01). Quartz's `isDraft` treats `"true"` as a draft, but `validateTranslation` only checks `=== true`, and `validatePost` (which refuses a non-boolean `draft`) runs only under `posts/`. The about pages are real non-post translation targets. | content copy + `pt/posts/publicado.md` with `translation: notes/rascunho` and `en/notes/rascunho.md` with `draft: "true"`: `validate-content.ts` exit 0, `build-site.mjs` exit 0, `en/notes/rascunho.html` not emitted, and `posts/publicado.html` has `<a class="language-switcher" href="/en/notes/rascunho">` plus `<link rel="alternate" hreflang="en" href="https://emersondantas.eti.br/en/notes/rascunho"/>` (expected: validator fails naming both files, as for `draft: true`) | in `validateTranslation`, treat the target as a draft with Quartz's own rule (`draft === true or draft === "true"`), or refuse a non-boolean `draft` on every content file, not only posts | 9c379aa - both: Quartz rule in the translation check and boolean `draft` on every file; probe turned into test "PUB-01 a published page may not link to a translation written as draft: \"true\"" |

## Notes

- `draft: yes` on a file outside `posts/` (e.g. `content/pt/rascunhos/ideia.md`) passes the validator and Quartz publishes it: page, `index.xml`, `sitemap.xml` and `contentIndex.json`. Off-contract (EDITORIAL puts posts in `posts/` and says `draft: true`), so not a PUB-01 breach as written; the second fix option above closes it too.
- A `description` containing `]]>` breaks `index.xml` (CDATA ends early; the feed is not well-formed XML and the rest of the value lands as raw elements). Titles are escaped. Raw HTML in a post body reaches the page anyway, so Emerson's PR review, not the validator, is the boundary for markup.
- `translation: /evil.com/x` in an EN post, with a file `content/pt/evil.com/x.md` in the same PR, renders the switcher as `href="//evil.com/x"`, a protocol-relative off-site link. The validator could require a slug without a leading `/` or `..`.
- `scripts/validate-content.ts` calls gray-matter with its default engines, which `eval` `---js` frontmatter; the validator ran such a file (exit 0) before Quartz refused it. The build then exits 1 and nothing deploys (N3 holds). Quartz passes `js`/`javascript` engines that throw; the validator could do the same.
- `.github/workflows/site.yml` grants `pages: write` and `id-token: write` at workflow level, so the PR build job holds them too. The deploy job's `if:` gates PUB-04 correctly; for same-repo PRs the workflow file itself comes from the PR, so G2 plus the `github-pages` environment branch policy are the real guard for N1.
- Cleared: a fresh clone at HEAD (`npm ci`, `blog:check`, `blog:build`) passes without the local `.quartz/plugins` symlinks; a draft post with `aliases: [leak-alias]` emits no alias page and no trace; a `translation` to `posts/reflexão` works because Quartz also emits the accented path; title/description/linkedin values are escaped in HTML (`"` in the LinkedIn URL becomes `&quot;`).
- Notes on `---js` frontmatter, PR job permissions, off-site `translation` and `]]>` in `description` fixed after the round at a6e60a9 (user: "Corrija as notas"); `draft` outside `posts/` closed by 9c379aa.
