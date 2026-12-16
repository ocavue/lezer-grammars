# @lezer-grammars/go

A [Go](https://go.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/go
```

## Usage

```ts
import { parser } from '@lezer-grammars/go'

const tree = parser.parse('package main')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/go'

const go = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/go`](https://www.npmjs.com/package/@lezer/go) (MIT), written by its authors.

## License

MIT
