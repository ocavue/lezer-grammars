# @lezer-grammars/splunk

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/splunk)](https://www.npmjs.com/package/@lezer-grammars/splunk)

A [Splunk SPL](https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference/9.1/introduction/understanding-spl-syntax) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/splunk
```

## Usage

```ts
import { parser } from '@lezer-grammars/splunk'

const tree = parser.parse('index=web | stats count by host')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/splunk'

const splunk = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as splunk } from '@lezer-grammars/splunk'

const parsers = new Map([
  ['splunk', splunk],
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
