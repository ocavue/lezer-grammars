# @lezer-grammars/cmake

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cmake)](https://www.npmjs.com/package/@lezer-grammars/cmake)

A [CMake](https://cmake.org/cmake/help/latest/manual/cmake-language.7.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cmake
```

## Usage

```ts
import { parser } from '@lezer-grammars/cmake'

const tree = parser.parse('project(demo LANGUAGES CXX)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cmake'

const cmake = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cmake } from '@lezer-grammars/cmake'

const parsers = new Map([
  ['cmake', cmake],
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
