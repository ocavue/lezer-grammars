# @lezer-grammars/html

An [HTML](https://developer.mozilla.org/docs/Web/HTML) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/html
```

## Usage

```ts
import { parser } from '@lezer-grammars/html'

const tree = parser.parse('<p>Hello</p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/html'

const html = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/html`](https://www.npmjs.com/package/@lezer/html) (MIT), written by its authors.

## License

MIT
