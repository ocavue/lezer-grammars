# @lezer-grammars/svelte

A [Svelte](https://svelte.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/svelte
```

## Usage

```ts
import { parser } from '@lezer-grammars/svelte'

const tree = parser.parse('{#if count > 0}<p>{count}</p>{/if}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/svelte'

const svelte = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

- [@lezer/html](https://github.com/lezer-parser/html) by Marijn Haverbeke (MIT): the element tokenizer and the element context tracker are ported from it.
- [@lezer/javascript](https://github.com/lezer-parser/javascript) and [@lezer/css](https://github.com/lezer-parser/css) by Marijn Haverbeke (MIT): parse the embedded scripts, styles, and expressions.
- [Svelte](https://github.com/sveltejs/svelte) by the Svelte contributors (MIT): the table of elements that an open tag closes is copied from its `html-tree-validation.js`. Its parser and its test samples were used to check the parser.
- [tree-sitter-svelte](https://github.com/tree-sitter-grammars/tree-sitter-svelte) by Amaan Qureshi (MIT): reference for the syntax tree.

## License

MIT
