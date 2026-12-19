import type { LezerThemeRule } from 'lezer-themes'
import { theme as dark } from 'lezer-themes/vitesse-dark'
import { theme as light } from 'lezer-themes/vitesse-light'

export const siteRules: readonly LezerThemeRule[] = light.rules.map((rule, i) => ({
  ...rule,
  color: rule.color && `light-dark(${rule.color}, ${dark.rules[i].color})`,
}))
