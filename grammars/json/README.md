# @lezer-grammars/json

This package re-exports the `parser` of [`@lezer/json`](https://www.npmjs.com/package/@lezer/json), the official [JSON](https://www.json.org/) grammar for [Lezer](https://lezer.codemirror.net/).

It exists so that every language in [`lezer-grammars`](https://github.com/prosekit/lezer-grammars) can be imported in the same way. If you only need JSON, use `@lezer/json` directly.

## Usage

```sh
npm install @lezer-grammars/json
```

```ts
import { parser } from '@lezer-grammars/json'

const tree = parser.parse('{"port": 3306}')
```

With CodeMirror 6:

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/json'

const json = new LanguageSupport(LRLanguage.define({ parser }))
```

The parser accepts standard JSON: one top-level value and no comments.

## Credits

The grammar is written by Marijn Haverbeke, Arun Srinivasan, and others, and is published as [`@lezer/json`](https://www.npmjs.com/package/@lezer/json) under the MIT license. Please report grammar problems to that project.
