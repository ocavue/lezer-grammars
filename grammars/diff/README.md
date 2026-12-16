# @lezer-grammars/diff

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/diff)](https://www.npmjs.com/package/@lezer-grammars/diff)

A [unified diff](https://www.gnu.org/software/diffutils/manual/html_node/Detailed-Unified.html) grammar for [Lezer](https://lezer.codemirror.net/), including the extended headers of [Git](https://git-scm.com/docs/diff-format).

## Install

```sh
npm install @lezer-grammars/diff
```

## Usage

```ts
import { parser } from '@lezer-grammars/diff'

const tree = parser.parse('@@ -1 +1 @@\n-old\n+new\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/diff'

const diff = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as diff } from '@lezer-grammars/diff'

const parsers = new Map([
  ['diff', diff],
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
