import { h } from "preact"
import {
  buttondownSubscribePage,
  buttondownUsername,
  isSubscribePage,
} from "../../email-subscribe/dist/buttondown.js"

export const EmailSubscribeLink = (opts) => {
  const label = opts?.label ?? "Assinar por e-mail"
  const username = buttondownUsername(opts)
  const href = buttondownSubscribePage(username)

  const Component = ({ fileData, displayClass }) => {
    // Onde o formulário já aparece, o link só o repetiria.
    if (isSubscribePage(fileData?.slug)) return null
    return h(
      "footer",
      { class: `email-subscribe-footer ${displayClass ?? ""}`.trim() },
      h(
        "a",
        {
          class: "email-subscribe-link",
          href,
          rel: "noopener noreferrer",
        },
        label,
      ),
    )
  }

  Component.css = `
.page[data-frame="full-width"] > #quartz-body > footer.email-subscribe-footer {
  box-sizing: border-box;
  grid-area: grid-footer;
  width: min(100%, var(--brand-reading-measure, 600px));
  max-width: var(--brand-reading-measure, 600px);
  min-width: 0;
  margin: 0.35rem auto 1.75rem;
  padding: 0;
  text-align: left;
}
.email-subscribe-link {
  font-family: var(--uiFont);
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--gray);
  text-decoration: underline;
  text-decoration-color: var(--brand-ochre-dark, #7a5d18);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
}
.email-subscribe-link:hover,
.email-subscribe-link:focus-visible {
  color: var(--brand-ochre-dark, #7a5d18);
}
.email-subscribe-link:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}
:root[saved-theme="dark"] .email-subscribe-link {
  text-decoration-color: var(--brand-ochre-light, #d4b15f);
}
:root[saved-theme="dark"] .email-subscribe-link:hover,
:root[saved-theme="dark"] .email-subscribe-link:focus-visible {
  color: var(--brand-ochre-light, #d4b15f);
}
`
  return Component
}
