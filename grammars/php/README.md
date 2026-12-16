# @lezer-grammars/php

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/php)](https://www.npmjs.com/package/@lezer-grammars/php)

A [PHP](https://www.php.net/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/php
```

## Usage

```ts
import { parser } from '@lezer-grammars/php'

const tree = parser.parse('<?php $port = 3306;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/php'

const php = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as php } from '@lezer-grammars/php'

const parsers = new Map([
  ['php', php],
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

A re-export of [`@lezer/php`](https://www.npmjs.com/package/@lezer/php). MIT, © Marijn Haverbeke and others.

## License

MIT
