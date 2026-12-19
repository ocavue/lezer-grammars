import { createVitesseRules } from '../families/vitesse.ts'
import type { LezerTheme } from '../types.ts'

export const theme: LezerTheme = {
  name: 'vitesse-black',
  displayName: 'Vitesse Black',
  type: 'dark',
  fg: '#dbd7cacc',
  bg: '#000000',
  rules: /* @__PURE__ */ createVitesseRules({
    comment: '#758575dd',
    keyword: '#4d9375',
    operator: '#cb7676',
    literal: '#c99076',
    punctuation: '#444444',
    string: '#c98a7d',
    regexp: '#c4704f',
    number: '#4c9a91',
    url: '#dedcd590',
    variable: '#bd976a',
    yellow: '#b8a965',
    func: '#80a665',
    typeCyan: '#5da994',
    heading: '#4d9375',
    quote: '#5d99a9',
    separator: '#79b8ff',
    inserted: '#85e89d',
    deleted: '#fdaeb7',
    changed: '#ffab70',
  }),
}
