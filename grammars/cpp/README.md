# @lezer-grammars/cpp

A [C and C++](https://isocpp.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cpp
```

## Usage

```ts
import { parser } from '@lezer-grammars/cpp'

const tree = parser.parse('int port = 3306;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cpp'

const cpp = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/cpp`](https://www.npmjs.com/package/@lezer/cpp) (MIT), written by its authors.

## License

MIT
