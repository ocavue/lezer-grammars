# @lezer-grammars/qmldir

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/qmldir)](https://www.npmjs.com/package/@lezer-grammars/qmldir)

A [qmldir](https://doc.qt.io/qt-6/qtqml-modules-qmldir.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/qmldir
```

## Usage

```ts
import { parser } from '@lezer-grammars/qmldir'

const tree = parser.parse('module Studio.Controls')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/qmldir'

const qmldir = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as qmldir } from '@lezer-grammars/qmldir'

const parsers = new Map([
  ['qmldir', qmldir],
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
