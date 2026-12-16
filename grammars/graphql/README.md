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

## Credits

- [GraphQL specification](https://spec.graphql.org/) by the GraphQL contributors (OWFa 1.0): reference for the parsing rules.
- [graphql-js](https://github.com/graphql/graphql-js) by the GraphQL contributors (MIT): reference for the parsing rules, and used to check the parser.
- [tree-sitter-graphql](https://github.com/bkegley/tree-sitter-graphql) by bkegley (MIT): reference for the syntax tree.

## License

MIT
