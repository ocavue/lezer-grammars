# @lezer-grammars/gdresource

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gdresource)](https://www.npmjs.com/package/@lezer-grammars/gdresource)

A [Godot resource](https://docs.godotengine.org/en/stable/engine_details/file_formats/tscn.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/gdresource
```

## Usage

```ts
import { parser } from '@lezer-grammars/gdresource'

const tree = parser.parse('[gd_scene format=3]')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gdresource'

const gdresource = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gdresource } from '@lezer-grammars/gdresource'

const parsers = new Map([
  ['gdresource', gdresource],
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
