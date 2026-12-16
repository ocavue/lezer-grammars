# @lezer-grammars/gherkin

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gherkin)](https://www.npmjs.com/package/@lezer-grammars/gherkin)

A [Gherkin](https://cucumber.io/docs/gherkin/reference/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/gherkin
```

## Usage

```ts
import { parser } from '@lezer-grammars/gherkin'

const tree = parser.parse('Feature: Checkout')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gherkin'

const gherkin = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gherkin } from '@lezer-grammars/gherkin'

const parsers = new Map([
  ['gherkin', gherkin],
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

- [Cucumber Gherkin](https://github.com/cucumber/gherkin/tree/0cce5a2e98f92f9ea68f160a9a78aadfb0b84dac), Cucumber Ltd, Gaspar Nagy, Björn Rasmusson, Peter Sergeant, and contributors (MIT). Adapted grammar rules and dialect keywords.

## License

MIT
