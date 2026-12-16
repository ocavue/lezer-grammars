# @lezer-grammars/css

A [CSS](https://developer.mozilla.org/docs/Web/CSS) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/css
```

## Usage

```ts
import { parser } from '@lezer-grammars/css'

const tree = parser.parse('a { color: red }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/css'

const css = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/css`](https://www.npmjs.com/package/@lezer/css) (MIT), written by its authors.

## License

MIT
