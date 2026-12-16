# @lezer-grammars/graphql

A [GraphQL](https://graphql.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/graphql
```

## Usage

```ts
import { parser } from '@lezer-grammars/graphql'

const tree = parser.parse('query { viewer { login } }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/graphql'

const graphql = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
