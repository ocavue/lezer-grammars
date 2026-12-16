# @lezer-grammars/toml

A [TOML](https://toml.io/) 1.1 grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/toml
```

## Usage

```ts
import { parser } from '@lezer-grammars/toml'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/toml'

const toml = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
