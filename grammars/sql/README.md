# @lezer-grammars/sql

A [SQL](https://en.wikipedia.org/wiki/SQL) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/sql
```

## Usage

```ts
import { parser } from '@lezer-grammars/sql'

const tree = parser.parse('SELECT id, name FROM users WHERE id = 1;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sql'

const sql = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-sql`](https://www.npmjs.com/package/@codemirror/lang-sql) (MIT), written by its authors. It exports the `StandardSQL` dialect only.

## License

MIT
