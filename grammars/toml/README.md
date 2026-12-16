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

## Credits

- [tree-sitter-toml](https://github.com/tree-sitter-grammars/tree-sitter-toml) by Ika (MIT): reference for the syntax tree.
- [toml-test](https://github.com/toml-lang/toml-test) by the TOML authors (MIT): used to check the parser.

## License

MIT
