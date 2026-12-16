# @lezer-grammars/nushell

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/nushell)](https://www.npmjs.com/package/@lezer-grammars/nushell)

A [Nushell](https://www.nushell.sh/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nushell
```

## Usage

```ts
import { parser } from '@lezer-grammars/nushell'

const tree = parser.parse('ls | where size > 10kb')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nushell'

const nushell = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as nushell } from '@lezer-grammars/nushell'

const parsers = new Map([
  ['nushell', nushell],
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

- [Nushell](https://github.com/nushell/nushell) by The Nushell Project Developers (MIT): the list of built-in subcommand names in `src/commands.ts` is generated from `help commands` of Nushell 0.117.0.

## License

MIT
