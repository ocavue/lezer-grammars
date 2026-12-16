# @lezer-grammars/dockerfile

A [Dockerfile](https://docs.docker.com/reference/dockerfile/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/dockerfile
```

## Usage

```ts
import { parser } from '@lezer-grammars/dockerfile'

const tree = parser.parse('FROM node:24 AS build')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dockerfile'

const dockerfile = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

- [BuildKit](https://github.com/moby/buildkit) (Apache-2.0): reference for the parsing rules, and used to check the parser.
- [tree-sitter-dockerfile](https://github.com/camdencheek/tree-sitter-dockerfile) by Camden Cheek (MIT): reference for the syntax tree.

## License

MIT
