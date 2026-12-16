# @lezer-grammars/jinja

A [Jinja](https://jinja.palletsprojects.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/jinja
```

## Usage

```ts
import { parser } from '@lezer-grammars/jinja'

const tree = parser.parse('Hello {{ name }}!')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/jinja'

const jinja = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-jinja`](https://www.npmjs.com/package/@codemirror/lang-jinja) (MIT), written by its authors.

## License

MIT
