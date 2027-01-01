import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { read, exists } from "./helpers/build"
import {
  BUTTONDOWN_USERNAME,
  embedSubscribeAction,
} from "../../plugins/email-subscribe/dist/buttondown.js"

const ACTION = embedSubscribeAction(BUTTONDOWN_USERNAME)

const PT = {
  title: "Receba os novos textos por e-mail",
  body: "Toda semana em que houver publicação nova, envio um resumo com os textos em português e em inglês.",
  email: "Seu e-mail",
  submit: "Assinar",
  privacy:
    "Você vai receber um e-mail para confirmar a assinatura. Os envios são feitos pelo Buttondown, e você pode cancelar a qualquer momento em cada e-mail. Para ter acesso aos seus dados ou pedir a exclusão, responda a qualquer um desses e-mails.",
  footer: "Assinar por e-mail",
}

const EN = {
  title: "Get new posts by email",
  body: "Every week there's something new, I send a roundup of posts in Portuguese and English.",
  email: "Your email",
  submit: "Subscribe",
  privacy:
    "You'll get an email to confirm your subscription. Emails are sent through Buttondown, and you can unsubscribe at any time from any email. To access or delete your data, reply to any of these emails.",
  footer: "Subscribe by email",
}

function formOf(html: string) {
  return html.match(
    /<form class="embeddable-buttondown-form email-subscribe-form"[\s\S]*?<\/form>/,
  )?.[0]
}

function assertSubscribeForm(html: string, copy: typeof PT, page: string) {
  const form = formOf(html)
  assert.ok(form, `${page}: missing subscribe form`)
  assert.match(html, new RegExp(copy.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), page)
  assert.match(html, new RegExp(copy.body.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), page)
  assert.match(html, new RegExp(copy.privacy.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), page)
  assert.match(form!, new RegExp(`action="${ACTION.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), page)
  assert.match(form!, /method="post"/, page)
  assert.match(form!, /<label class="email-subscribe-label" for="email-subscribe-email">/, page)
  assert.match(form!, new RegExp(`>${copy.email}</label>`), page)
  assert.match(
    form!,
    /<input[^>]*id="email-subscribe-email"[^>]*type="email"[^>]*name="email"[^>]*required/,
    page,
  )
  assert.match(form!, /<input type="hidden" name="embed" value="1"\/>/, page)
  assert.match(form!, new RegExp(`<button type="submit">${copy.submit}</button>`), page)
  assert.doesNotMatch(html, /<iframe/i, page)
  assert.doesNotMatch(html, /buttondown\.com\/[^"' ]+\.js|embed\.buttondown/i, page)
  const articleEnd = html.indexOf("</article>")
  const formAt = html.indexOf(form!)
  assert.ok(formAt > articleEnd && articleEnd > 0, `${page}: form is not after the article`)
}

function assertNoSubscribeForm(html: string, page: string) {
  assert.doesNotMatch(html, /email-subscribe-form|embed-subscribe/, page)
  assert.doesNotMatch(html, /Receba os novos textos por e-mail|Get new posts by email/, page)
}

test("SUB-01 PT and EN homes and posts show the Buttondown HTML subscribe form", () => {
  assertSubscribeForm(read("index.html"), PT, "index.html")
  assertSubscribeForm(read("posts/primeiro-post.html"), PT, "posts/primeiro-post.html")
  assertSubscribeForm(read("posts/segundo-post.html"), PT, "posts/segundo-post.html")
  assertSubscribeForm(read("en/index.html"), EN, "en/index.html")
  assertSubscribeForm(read("en/posts/first-post.html"), EN, "en/posts/first-post.html")
})

test("SUB-02 tag, folder and about pages do not show the subscribe form", () => {
  const pages = [
    "tags/tecnologia.html",
    "tags/vida.html",
    "sobre.html",
    "en/tags/technology.html",
    "en/about.html",
  ]
  for (const page of pages) {
    const file = exists(page) ? page : page.replace(/\.html$/, "/index.html")
    assert.ok(exists(file), page)
    assertNoSubscribeForm(read(file), file)
  }
  for (const folder of ["posts.html", "tags.html", "en/posts.html", "en/tags.html"]) {
    const file = exists(folder) ? folder : folder.replace(/\.html$/, "/index.html")
    if (!exists(file)) continue
    assertNoSubscribeForm(read(file), file)
  }
})

test("SUB-03 pages without the form have a discrete footer link to the Buttondown subscribe page", () => {
  const href = `https://buttondown.com/${BUTTONDOWN_USERNAME}`
  for (const [page, label] of [
    ["sobre.html", PT.footer],
    ["posts/index.html", PT.footer],
    ["tags/vida.html", PT.footer],
    ["en/about.html", EN.footer],
    ["en/posts/index.html", EN.footer],
  ] as const) {
    const html = read(page)
    assert.match(
      html,
      new RegExp(
        `<a class="email-subscribe-link" href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>${label}</a>`,
      ),
      page,
    )
  }
})

test("SUB-04 the Buttondown username lives in one module and posts to emersondantas", () => {
  const source = readFileSync("plugins/email-subscribe/dist/buttondown.js", "utf8")
  assert.match(source, /export const BUTTONDOWN_USERNAME = "emersondantas"/)
  assert.equal(BUTTONDOWN_USERNAME, "emersondantas")
  assert.equal(ACTION, "https://buttondown.com/api/emails/embed-subscribe/emersondantas")
  const yaml =
    readFileSync("quartz.config.yaml", "utf8") + readFileSync("quartz.config.en.yaml", "utf8")
  assert.doesNotMatch(yaml, /embed-subscribe\//)
  assert.doesNotMatch(source, /BUTTONDOWN_USERNAME_PLACEHOLDER/)
})
