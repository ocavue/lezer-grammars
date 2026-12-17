# @lezer-grammars/glimmer

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/glimmer)](https://www.npmjs.com/package/@lezer-grammars/glimmer)

A [Glimmer (GJS and GTS)](https://rfcs.emberjs.com/id/0779-first-class-component-templates/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/glimmer
```

## Usage

```ts
import { parser } from '@lezer-grammars/glimmer'

const tree = parser.parse('<template>Hello {{@name}}</template>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/glimmer'

const glimmer = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as glimmer } from '@lezer-grammars/glimmer'

const parsers = new Map([
  ['glimmer', glimmer],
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
