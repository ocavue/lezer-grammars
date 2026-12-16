# @lezer-grammars/ini

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ini)](https://www.npmjs.com/package/@lezer-grammars/ini)

An INI grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ini
```

## Usage

```ts
import { parser } from '@lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ini'

const ini = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) (with [`prosemirror-hilighter`](TODO_LINK)):

```ts
TODO 
```

## License

MIT
