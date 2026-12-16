# @lezer-grammars/makefile

A [Makefile](https://www.gnu.org/software/make/manual/make.html) (GNU make) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/makefile
```

## Usage

```ts
import { parser } from '@lezer-grammars/makefile'

const tree = parser.parse('all: main.o\n\t$(CC) -o $@ $^\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/makefile'

const makefile = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

- [GNU make manual](https://www.gnu.org/software/make/manual/make.html) by the Free Software Foundation (GFDL-1.3-or-later): reference for the syntax.
- [GNU make](https://www.gnu.org/software/make/) (GPL-3.0-or-later): run to check the parser. No code or tests were copied.

## License

MIT
