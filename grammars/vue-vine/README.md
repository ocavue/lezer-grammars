# @lezer-grammars/vue-vine

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/vue-vine)](https://www.npmjs.com/package/@lezer-grammars/vue-vine)

A [Vue Vine](https://vue-vine.dev/specification/overview.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/vue-vine
```

## Usage

```ts
import { parser } from '@lezer-grammars/vue-vine'

const tree = parser.parse('const Title = () => vine`<h1>Inbox</h1>`')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/vue-vine'

const vueVine = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as vueVine } from '@lezer-grammars/vue-vine'

const parsers = new Map([
  ['vue-vine', vueVine],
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
