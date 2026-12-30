import { h } from "preact"
import { buttondownUsername, embedSubscribeAction, isSubscribePage } from "./buttondown.js"

const copy = {
  title: "Receba os novos textos por e-mail",
  body: "Toda semana em que houver publicação nova, envio um resumo com os textos em português e em inglês.",
  emailLabel: "Seu e-mail",
  submit: "Assinar",
  privacy:
    "Você vai receber um e-mail para confirmar a assinatura. Os envios são feitos pelo Buttondown, e você pode cancelar a qualquer momento em cada e-mail. Para ter acesso aos seus dados ou pedir a exclusão, responda a qualquer um desses e-mails.",
}

export const EmailSubscribe = (opts) => {
  const title = opts?.title ?? copy.title
  const body = opts?.body ?? copy.body
  const emailLabel = opts?.emailLabel ?? copy.emailLabel
  const submit = opts?.submit ?? copy.submit
  const privacy = opts?.privacy ?? copy.privacy
  const username = buttondownUsername(opts)
  const action = embedSubscribeAction(username)

  const Component = ({ fileData, displayClass }) => {
    if (!isSubscribePage(fileData?.slug)) return null
    const fieldId = "email-subscribe-email"
    return h(
      "section",
      {
        class: `email-subscribe ${displayClass ?? ""}`.trim(),
        "aria-labelledby": "email-subscribe-title",
      },
      h("h2", { id: "email-subscribe-title", class: "email-subscribe-title" }, title),
      h("p", { class: "email-subscribe-body" }, body),
      h(
        "form",
        {
          class: "embeddable-buttondown-form email-subscribe-form",
          action,
          method: "post",
        },
        h("label", { class: "email-subscribe-label", for: fieldId }, emailLabel),
        h(
          "div",
          { class: "email-subscribe-row" },
          h("input", {
            id: fieldId,
            type: "email",
            name: "email",
            required: true,
            autocomplete: "email",
            inputmode: "email",
          }),
          h("input", { type: "hidden", name: "embed", value: "1" }),
          h("button", { type: "submit" }, submit),
        ),
      ),
      h("p", { class: "email-subscribe-privacy" }, privacy),
    )
  }

  Component.css = `
.email-subscribe {
  box-sizing: border-box;
  margin: 2.25rem 0 0.5rem;
  padding: 1.15rem 0 0.15rem;
  border-top: 1px solid var(--lightgray);
}
.email-subscribe-title {
  margin: 0 0 0.45rem;
  font-family: var(--headerFont);
  font-size: 1.25rem;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--dark);
}
.email-subscribe-body {
  margin: 0 0 0.9rem;
  font-family: var(--bodyFont);
  font-size: 1rem;
  line-height: 1.55;
  color: var(--darkgray);
}
.email-subscribe-label {
  display: block;
  margin: 0 0 0.35rem;
  font-family: var(--uiFont);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--dark);
}
.email-subscribe-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  align-items: stretch;
}
.email-subscribe-form input[type="email"] {
  box-sizing: border-box;
  flex: 1 1 14rem;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--gray);
  border-radius: 3px;
  background: var(--light);
  color: var(--dark);
  font-family: var(--uiFont);
  font-size: 1rem;
  line-height: 1.3;
}
.email-subscribe-form button {
  box-sizing: border-box;
  flex: 0 0 auto;
  min-height: 2.75rem;
  min-width: 7.5rem;
  padding: 0.55rem 1.05rem;
  border: 1px solid var(--brand-ink, #0f2236);
  border-radius: 3px;
  background: var(--brand-ink, #0f2236);
  color: var(--brand-paper, #f8f7f4);
  font-family: var(--uiFont);
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
}
.email-subscribe-form input[type="email"]:focus-visible,
.email-subscribe-form button:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}
.email-subscribe-privacy {
  margin: 0.75rem 0 0;
  font-family: var(--uiFont);
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--gray);
}
:root[saved-theme="dark"] .email-subscribe-form button {
  border-color: var(--brand-ochre-light, #d4b15f);
  background: var(--brand-ochre-light, #d4b15f);
  color: var(--brand-night, #0b1622);
}
@media (max-width: 799px) {
  .email-subscribe {
    margin-top: 1.75rem;
  }
  .email-subscribe-title {
    font-size: 1.15rem;
  }
  .email-subscribe-form button {
    width: 100%;
  }
}
`
  return Component
}
