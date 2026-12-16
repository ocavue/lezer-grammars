# @lezer-grammars/gitignore

A [gitignore](https://git-scm.com/docs/gitignore) grammar for [Lezer](https://lezer.codemirror.net/). It also reads `.dockerignore` and `.npmignore` files.

## Install

```sh
npm install @lezer-grammars/gitignore
```

## Usage

```ts
import { parser } from '@lezer-grammars/gitignore'

const tree = parser.parse('node_modules/')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gitignore'

const gitignore = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
