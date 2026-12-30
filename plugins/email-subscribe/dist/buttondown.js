// Único ponto com o nome de usuário público do Buttondown.
export const BUTTONDOWN_USERNAME = "emersondantas"

export function buttondownUsername(opts) {
  const fromOpts = opts?.username
  if (typeof fromOpts === "string" && fromOpts.trim() !== "") return fromOpts.trim()
  return BUTTONDOWN_USERNAME
}

export function embedSubscribeAction(username) {
  return `https://buttondown.com/api/emails/embed-subscribe/${username}`
}

export function buttondownSubscribePage(username) {
  return `https://buttondown.com/${username}`
}

export function isSubscribePage(slug) {
  // Homes and posts only. Folder indexes such as posts/index stay out.
  return slug === "index" || /^posts\/(?!index$)[^/]+$/.test(slug ?? "")
}
