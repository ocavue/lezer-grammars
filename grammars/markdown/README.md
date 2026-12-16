# @lezer-grammars/markdown

A [Markdown](https://commonmark.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/markdown
```

## Usage

```ts
import { parser } from '@lezer-grammars/markdown'

const tree = parser.parse('# Hello\n\nSome *emphasis*.')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { defineLanguageFacet, Language, LanguageSupport } from '@codemirror/language'
import { parser } from '@lezer-grammars/markdown'

const markdown = new LanguageSupport(new Language(defineLanguageFacet(), parser))
```

## Credits

This package only re-exports the parser of the official [`@lezer/markdown`](https://www.npmjs.com/package/@lezer/markdown) (MIT), written by its authors.

## License

MIT
