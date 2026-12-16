# @lezer-grammars/dotenv

A [dotenv](https://github.com/motdotla/dotenv) (`.env` file) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/dotenv
```

## Usage

```ts
import { parser } from '@lezer-grammars/dotenv'

const tree = parser.parse('PORT=3000')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dotenv'

const dotenv = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

- [dotenv](https://github.com/motdotla/dotenv) by Scott Motte (BSD-2-Clause): reference for the parsing rules, and used to check the parser.
- [tree-sitter-dotenv](https://github.com/pnx/tree-sitter-dotenv) by Henrik Hautakoski (MIT): reference for the syntax tree.

## License

MIT
