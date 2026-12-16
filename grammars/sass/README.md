# @lezer-grammars/sass

A [Sass](https://sass-lang.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/sass
```

## Usage

```ts
import { parser } from '@lezer-grammars/sass'

const tree = parser.parse('$primary: #333;\n.a { color: $primary; }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sass'

const sass = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/sass`](https://www.npmjs.com/package/@lezer/sass) (MIT), written by its authors.

## License

MIT
