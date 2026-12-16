# @lezer-grammars/properties

A [Java properties](<https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Properties.html#load(java.io.Reader)>) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/properties
```

## Usage

```ts
import { parser } from '@lezer-grammars/properties'

const tree = parser.parse('server.port = 8080')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/properties'

const properties = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
