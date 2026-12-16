# @lezer-grammars/json

A JSON grammar for [Lezer](https://lezer.codemirror.net/). It re-exports the official [`@lezer/json`](https://www.npmjs.com/package/@lezer/json).

## Install

```sh
npm install @lezer-grammars/json
```

## Usage

```ts
import { parser } from '@lezer-grammars/json'

const tree = parser.parse('{"port": 3306}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/json'

const json = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

The grammar is written by the authors of [`@lezer/json`](https://www.npmjs.com/package/@lezer/json) (MIT).

## License

MIT
