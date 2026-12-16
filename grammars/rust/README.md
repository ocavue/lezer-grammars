# @lezer-grammars/rust

A [Rust](https://www.rust-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/rust
```

## Usage

```ts
import { parser } from '@lezer-grammars/rust'

const tree = parser.parse('const PORT: u16 = 3306;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/rust'

const rust = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/rust`](https://www.npmjs.com/package/@lezer/rust) (MIT), written by its authors.

## License

MIT
