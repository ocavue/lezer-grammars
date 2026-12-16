export const LANG = '__LANG__'

export function fillText(template: string, id: string): string {
  return template.replaceAll(LANG, id)
}

export function fillHTML(html: string, id: string): string {
  return html.replaceAll(LANG, `<span data-lang>${id}</span>`)
}
