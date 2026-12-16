# lezer-grammars

A collection of [Lezer](https://lezer.codemirror.net/) grammars in one package. Each language has its own entry, so you only load the languages that you import.

## Usage

```sh
npm install lezer-grammars
```

```ts
import { parser } from 'lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

With CodeMirror 6:

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from 'lezer-grammars/ini'

const ini = new LanguageSupport(LRLanguage.define({ parser }))
```

Every language is also published as its own package, such as [`@lezer-grammars/ini`](https://www.npmjs.com/package/@lezer-grammars/ini). See the [list of languages](https://github.com/prosekit/lezer-grammars#packages) and the README of each package for the syntax it supports.
