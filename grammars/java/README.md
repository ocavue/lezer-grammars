# @lezer-grammars/java

A [Java](https://www.java.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/java
```

## Usage

```ts
import { parser } from '@lezer-grammars/java'

const tree = parser.parse('class Main {}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/java'

const java = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@lezer/java`](https://www.npmjs.com/package/@lezer/java) (MIT), written by its authors.

## License

MIT
