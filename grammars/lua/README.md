# @lezer-grammars/lua

A [Lua](https://www.lua.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/lua
```

## Usage

```ts
import { parser } from '@lezer-grammars/lua'

const tree = parser.parse('local x <const> = 1')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/lua'

const lua = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
