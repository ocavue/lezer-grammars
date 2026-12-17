# @lezer-grammars/puppet

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/puppet)](https://www.npmjs.com/package/@lezer-grammars/puppet)

A [Puppet](https://help.puppet.com/core/current/content/puppetcore/language-and-concepts.htm) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/puppet
```

## Usage

```ts
import { parser } from '@lezer-grammars/puppet'

const tree = parser.parse('include profile::web')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/puppet'

const puppet = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as puppet } from '@lezer-grammars/puppet'

const parsers = new Map([
  ['puppet', puppet],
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
