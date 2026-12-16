# @lezer-grammars/angular

An [Angular template](https://angular.dev/guide/templates) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/angular
```

## Usage

```ts
import { parser } from '@lezer-grammars/angular'

const tree = parser.parse('<p>{{ title }}</p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/angular'

const angular = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-angular`](https://www.npmjs.com/package/@codemirror/lang-angular) (MIT), written by its authors.

## License

MIT
