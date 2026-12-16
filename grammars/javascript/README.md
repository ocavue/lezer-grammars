# @lezer-grammars/javascript

A [JavaScript](https://developer.mozilla.org/docs/Web/JavaScript) grammar for [Lezer](https://lezer.codemirror.net/). It re-exports the official [`@lezer/javascript`](https://www.npmjs.com/package/@lezer/javascript).

## Install

```sh
npm install @lezer-grammars/javascript
```

## Usage

```ts
import { parser } from '@lezer-grammars/javascript'

const tree = parser.parse('const port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/javascript'

const javascript = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

The grammar is written by the authors of [`@lezer/javascript`](https://www.npmjs.com/package/@lezer/javascript) (MIT).

## License

MIT
