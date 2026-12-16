# @lezer-grammars/makefile

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/makefile)](https://www.npmjs.com/package/@lezer-grammars/makefile)

A [Makefile](https://www.gnu.org/software/make/manual/make.html) (GNU make) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/makefile
```

## Usage

```ts
import { parser } from '@lezer-grammars/makefile'

const tree = parser.parse('all: main.o\n\t$(CC) -o $@ $^\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/makefile'

const makefile = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as makefile } from '@lezer-grammars/makefile'

const parsers = new Map([
  ['makefile', makefile],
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
