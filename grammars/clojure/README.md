# @lezer-grammars/clojure

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/clojure)](https://www.npmjs.com/package/@lezer-grammars/clojure)

A [Clojure](https://clojure.org/reference/reader) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/clojure
```

## Usage

```ts
import { parser } from '@lezer-grammars/clojure'

const tree = parser.parse('(defn square [x] (* x x))')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/clojure'

const clojure = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as clojure } from '@lezer-grammars/clojure'

const parsers = new Map([
  ['clojure', clojure],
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
