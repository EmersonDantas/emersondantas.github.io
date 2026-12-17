# STATE

## Decisions

### AD-001
- **Decision**: O site é uma cópia do Quartz v5.5.0 versionada na raiz do repositório; componentes próprios ficam em plugins locais em `plugins/`, um componente por plugin.
- **Reason**: Pergunta "Qual arquitetura o blog deve usar: repo enxuto com o Quartz baixado no CI em tag fixa mais um plugin local nosso (A), ou uma cópia completa do Quartz versionada no repositório (B)?" - user: "B: cópia do Quartz". No v5, componentes novos entram como plugin mesmo numa cópia (docs/customizing components.md, seção 4), por isso os plugins locais.
- **Trade-off**: Upgrades do Quartz exigem `npx quartz upgrade` e merge; o repositório carrega o código do Quartz.
- **Scope**: Todo o site.
- **Date**: 2026-12-17
- **Status**: active

### AD-002
- **Decision**: Cada idioma é um build separado do Quartz: PT de `content/pt` para `public/`, EN de `content/en` para `public/en`, cada um com seu `quartz.config*.yaml`.
- **Reason**: `locale` é um valor único por config (docs/features/i18n.md); Q4 pediu PT e EN com interface no idioma de cada página.
- **Trade-off**: Dois builds por deploy; links entre idiomas são links absolutos entre builds, não links internos do Quartz.
- **Scope**: Conteúdo, configuração, CI.
- **Date**: 2026-12-17
- **Status**: active

## Testing

> O repositório não tinha testes. Proposto em 2026-12-17; confirmado pelo usuário com a aprovação de `tasks.md` em 2026-12-17: "Aprovo, pode começar".

| Code layer | Test type | Depth | Location | Command |
| --- | --- | --- | --- | --- |
| Plugin `plugins/blog` (helpers, componentes) | unit (`node:test` via `tsx`) | cada critério que o componente decide; casos de borda | `tests/blog/*.unit.test.ts` | `npx tsx --test tests/blog/*.unit.test.ts` |
| Validador de conteúdo `scripts/validate-content.ts` | unit | cada regra e cada erro | `tests/blog/*.unit.test.ts` | idem |
| Build do site (configs, layout, saída HTML/XML/JSON) | integração: build real sobre `tests/fixtures/content`, asserts na saída | um teste por critério visível no HTML | `tests/blog/*.build.test.ts` | `npx tsx --test tests/blog/*.build.test.ts` |
| Workflow do GitHub Actions | unit: parse do YAML | gatilhos, `if`, `needs` | `tests/blog/workflow.unit.test.ts` | junto dos unit |
| Visual no navegador (tema, largura) | check manual no navegador | UI-04, UI-05 | `tasks.md ## Checks` | - |
| Código do Quartz | os testes do próprio Quartz | sem mudança | `quartz/**/*.test.ts` | `npm test` |

## Handoff
