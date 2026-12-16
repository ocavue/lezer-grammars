# @lezer-grammars/r

An [R](https://www.r-project.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/r
```

## Usage

```ts
import { parser } from '@lezer-grammars/r'

const tree = parser.parse('x <- c(1, 2, 3)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/r'

const r = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
