# @lezer-grammars/xml

An [XML](https://www.w3.org/XML/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/xml
```

## Usage

```ts
import { parser } from '@lezer-grammars/xml'

const tree = parser.parse('<port>3306</port>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/xml'

const xml = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/xml`](https://www.npmjs.com/package/@lezer/xml) (MIT), written by its authors.

## License

MIT
