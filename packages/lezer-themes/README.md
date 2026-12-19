# lezer-themes

[![NPM version](https://img.shields.io/npm/v/lezer-themes)](https://www.npmjs.com/package/lezer-themes)

A collection of syntax highlighting themes for [Lezer](https://lezer.codemirror.net/).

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

A theme is a list of rules. Each rule gives a style to one or more [highlighting tags](https://lezer.codemirror.net/docs/ref/#highlight.tags), in the input shape of [`tagHighlighter`](https://lezer.codemirror.net/docs/ref/#highlight.tagHighlighter). The rules also work as a CodeMirror highlight style:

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
