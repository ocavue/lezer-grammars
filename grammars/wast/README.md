# @lezer-grammars/wast

A [WebAssembly text format](https://webassembly.github.io/spec/core/text/index.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/wast
```

## Usage

```ts
import { parser } from '@lezer-grammars/wast'

const tree = parser.parse('(module (func (export "answer") (result i32) i32.const 42))')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/wast'

const wast = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-wast`](https://www.npmjs.com/package/@codemirror/lang-wast) (MIT), written by its authors.

## License

MIT
