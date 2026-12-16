# @lezer-grammars/protobuf

A [Protocol Buffers](https://protobuf.dev/) grammar for [Lezer](https://lezer.codemirror.net/). It covers proto2, proto3, and editions.

## Install

```sh
npm install @lezer-grammars/protobuf
```

## Usage

```ts
import { parser } from '@lezer-grammars/protobuf'

const tree = parser.parse('syntax = "proto3";')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/protobuf'

const protobuf = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
