# @lezer-grammars/ruby

A [Ruby](https://www.ruby-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ruby
```

## Usage

```ts
import { parser } from '@lezer-grammars/ruby'

const tree = parser.parse('puts "Hello, #{name}"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ruby'

const ruby = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
