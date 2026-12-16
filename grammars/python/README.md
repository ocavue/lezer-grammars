# @lezer-grammars/python

A [Python](https://www.python.org) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/python
```

## Usage

```ts
import { parser } from '@lezer-grammars/python'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/python'

const python = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/python`](https://www.npmjs.com/package/@lezer/python) (MIT), written by its authors.

## License

MIT
