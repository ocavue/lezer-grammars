# lezer-themes

[![NPM version](https://img.shields.io/npm/v/lezer-themes)](https://www.npmjs.com/package/lezer-themes)

A collection of 64 syntax highlighting themes for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install lezer-themes @lezer/highlight
```

## Usage

Import a single theme by subpath:

```ts
import { theme } from 'lezer-themes/github-dark'

console.log(theme.bg, theme.fg, theme.rules)
```

A theme is a list of rules. Each rule gives a style to one or more [highlighting tags](https://lezer.codemirror.net/docs/ref/#highlight.tags):

```ts
import { tags as t } from '@lezer/highlight'
import type { LezerTheme } from 'lezer-themes'

const theme: LezerTheme = {
  name: 'my-theme',
  displayName: 'My Theme',
  type: 'dark',
  fg: '#e1e4e8',
  bg: '#24292e',
  rules: [
    { tag: t.comment, color: '#6a737d', fontStyle: 'italic' },
    { tag: [t.keyword, t.operator], color: '#f97583' },
  ],
}
```

The rules have the same shape as the input of [`tagHighlighter`](https://lezer.codemirror.net/docs/ref/#highlight.tagHighlighter), so you can turn them into a highlighter:

```ts
import { tagHighlighter } from '@lezer/highlight'
import { theme } from 'lezer-themes/github-dark'

const highlighter = tagHighlighter(
  theme.rules.map((rule, index) => ({ tag: rule.tag, class: `rule-${index}` })),
)
```

They also work as a CodeMirror highlight style:

```ts
import { HighlightStyle } from '@codemirror/language'
import { theme } from 'lezer-themes/github-dark'

const highlightStyle = HighlightStyle.define(theme.rules)
```

List all bundled themes:

```ts
import { bundledThemesInfo, themeNames } from 'lezer-themes'
```

## License

MIT. See [NOTICE](./NOTICE) for third-party theme licenses.
