# lezer-themes

[![NPM version](https://img.shields.io/npm/v/lezer-themes)](https://www.npmjs.com/package/lezer-themes)

A collection of 64 syntax highlighting themes for [Lezer](https://lezer.codemirror.net/), compiled from [tm-themes](https://www.npmjs.com/package/tm-themes).

## Install

```sh
npm install lezer-themes
```

## Usage

Import a single theme by subpath:

```ts
import { theme } from 'lezer-themes/github-dark'

console.log(theme.bg, theme.fg, theme.styles.keyword)
```

List all bundled themes:

```ts
import { bundledThemesInfo, themeNames } from 'lezer-themes'
```

## License

MIT. See [NOTICE](./NOTICE) for third-party theme licenses.
