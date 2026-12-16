# @lezer-grammars/java

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/java)](https://www.npmjs.com/package/@lezer-grammars/java)

A [Java](https://www.java.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/java
```

## Usage

```ts
import { parser } from '@lezer-grammars/java'

const tree = parser.parse('class Main {}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/java'

const java = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as java } from '@lezer-grammars/java'

const parsers = new Map([
  ['java', java],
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

## Credits

A re-export of [`@lezer/java`](https://www.npmjs.com/package/@lezer/java). MIT, © Marijn Haverbeke and others.

## License

MIT
