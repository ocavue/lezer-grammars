# @lezer-grammars/prolog

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/prolog)](https://www.npmjs.com/package/@lezer-grammars/prolog)

A [Prolog](https://www.swi-prolog.org/pldoc/man?section=syntax) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/prolog
```

## Usage

```ts
import { parser } from '@lezer-grammars/prolog'

const tree = parser.parse('edge(a, b).')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/prolog'

const prolog = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as prolog } from '@lezer-grammars/prolog'

const parsers = new Map([
  ['prolog', prolog],
  // ... more languages
])

const highlightPlugin = createHighlightPlugin({
  parser: createParser({
    highlighter: classHighlighter,
    parse: ({ content, language }) => {
      const parser = language ? parsers.get(language) : null
      return parser?.parse(content)
    },
  }),
})
```

## License

MIT
