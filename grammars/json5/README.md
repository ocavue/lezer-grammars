# @lezer-grammars/json5

A [JSON5](https://json5.org/) grammar for [Lezer](https://lezer.codemirror.net/). It also parses JSON with comments (JSONC) and JSON Lines.

## Install

```sh
npm install @lezer-grammars/json5
```

## Usage

```ts
import { parser } from '@lezer-grammars/json5'

const tree = parser.parse('{ port: 3306, }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/json5'

const json5 = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
