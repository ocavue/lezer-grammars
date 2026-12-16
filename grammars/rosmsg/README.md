# @lezer-grammars/rosmsg

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/rosmsg)](https://www.npmjs.com/package/@lezer-grammars/rosmsg)

A [ROS Interface](https://design.ros2.org/articles/legacy_interface_definition.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/rosmsg
```

## Usage

```ts
import { parser } from '@lezer-grammars/rosmsg'

const tree = parser.parse('float64 velocity')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/rosmsg'

const rosmsg = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as rosmsg } from '@lezer-grammars/rosmsg'

const parsers = new Map([
  ['rosmsg', rosmsg],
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
