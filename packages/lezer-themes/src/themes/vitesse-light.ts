import { createVitesseRules } from '../families/vitesse.ts'
import type { LezerTheme } from '../types.ts'

export const theme: LezerTheme = {
  name: 'vitesse-light',
  displayName: 'Vitesse Light',
  type: 'light',
  fg: '#393a34',
  bg: '#ffffff',
  rules: /* @__PURE__ */ createVitesseRules({
    comment: '#a0ada0',
    keyword: '#1e754f',
    operator: '#ab5959',
    literal: '#a65e2b',
    punctuation: '#999999',
    string: '#b56959',
    regexp: '#ab5e3f',
    number: '#2f798a',
    url: '#393a3490',
    variable: '#b07d48',
    yellow: '#998418',
    func: '#59873a',
    typeCyan: '#2e8f82',
    heading: '#1c6b48',
    quote: '#2e808f',
    separator: '#005cc5',
    inserted: '#22863a',
    deleted: '#b31d28',
    changed: '#e36209',
  }),
}
