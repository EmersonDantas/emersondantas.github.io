# blog-quartz proofs

**HEAD**: a6e60a9
**Tree**: clean
**Shell**: /bin/bash -o pipefail
**Result**: 41 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `walk - abrir / do build local, alternar o tema, recarregar, abrir um post; registrar em ## Handoff **Walked:**` | pass (Walked) |
| C2 | `walk - em cada página e largura, document.documentElement.scrollWidth <= window.innerWidth; registrar em **Wal` | pass (Walked) |
| HOME-01 | `run blog` | pass |
| HOME-02 | `run blog` | pass |
| NAV-01 | `run blog` | pass |
| NAV-02 | `run blog` | pass |
| POST-01 | `run blog` | pass |
| POST-02 | `run blog` | pass |
| UI-01 | `run blog` | pass |
| UI-02 | `run blog` | pass |
| UI-03 | `run blog` | pass |
| UI-04 | `check C1` | pass |
| UI-05 | `check C2` | pass |
| SEARCH-01 | `run blog` | pass |
| ABOUT-01 | `run blog` | pass |
| ABOUT-02 | `run blog` | pass |
| ABOUT-03 | `run blog` | pass |
| PUB-01 | `run blog` | pass |
| PUB-02 | `run blog` | pass |
| PUB-03 | `run blog` | pass |
| PUB-04 | `run blog` | pass |
| PUB-05 | `run blog` | pass |
| PUB-06 | `run blog` | pass |
| PUB-07 | `run blog` | pass |
| FEED-01 | `run blog` | pass |
| I18N-01 | `run blog` | pass |
| I18N-02 | `run blog` | pass |
| I18N-03 | `run blog` | pass |
| I18N-04 | `run blog` | pass |
| I18N-05 | `run blog` | pass |
| I18N-06 | `run blog` | pass |
| I18N-07 | `run blog` | pass |
| I18N-08 | `run blog` | pass |
| I18N-09 | `run blog` | pass |
| I18N-10 | `run blog` | pass |
| I18N-11 | `run blog` | pass |
| I18N-12 | `run blog` | pass |
| Build | `npm ci` | pass |
| Build | `npm run blog:build` | pass |
| Build | `npx tsc --noEmit` | pass |
| Build | `npm run blog:test` | pass |

## Output

`Run blog` - exit 0

```
✔ I18N-11 each of the four EN tag pages exists and lists only its EN posts (0.217959ms)
✔ PUB-03 a pull request to master runs the build and tests (0.737416ms)
✔ PUB-03 the build job never deploys (0.065208ms)
✔ PUB-04 deploy runs only on a push to master (0.094084ms)
✔ PUB-04 a pull request run never cancels a pending deploy (0.049083ms)
✔ PUB-05 deploy waits for a green build that runs checks before uploading (0.083ms)
✔ PUB-03 the pull request build job holds no permission to publish (0.149083ms)
ℹ tests 50
ℹ suites 0
ℹ pass 50
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4825.105167
```
