# @lezer-grammars/vue

A [Vue](https://vuejs.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/vue
```

## Usage

```ts
import { parser } from '@lezer-grammars/vue'

const tree = parser.parse('<template><p>{{ message }}</p></template>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/vue'

const vue = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-vue`](https://www.npmjs.com/package/@codemirror/lang-vue) (MIT), written by its authors.

## License

MIT
