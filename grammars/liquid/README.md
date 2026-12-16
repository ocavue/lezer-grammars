# @lezer-grammars/liquid

A [Liquid](https://shopify.github.io/liquid/) template grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/liquid
```

## Usage

```ts
import { parser } from '@lezer-grammars/liquid'

const tree = parser.parse('Hello {{ user.name | capitalize }}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/liquid'

const liquid = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-liquid`](https://www.npmjs.com/package/@codemirror/lang-liquid) (MIT), written by its authors.

## License

MIT
