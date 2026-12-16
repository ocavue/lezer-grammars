# @lezer-grammars/php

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

## Credits

This package only re-exports the parser of the official [`@lezer/php`](https://www.npmjs.com/package/@lezer/php) (MIT), written by its authors.

## License

MIT
