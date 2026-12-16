# @lezer-grammars/ini

An INI grammar for [Lezer](https://lezer.codemirror.net/), with syntax highlighting. It covers the common INI dialects, such as `.gitconfig`, `php.ini`, `my.cnf`, and systemd unit files.

## Usage

```sh
npm install @lezer-grammars/ini
```

```ts
import { parser } from '@lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

With CodeMirror 6:

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ini'

const ini = new LanguageSupport(LRLanguage.define({ parser }))
```

## Supported syntax

- Sections: `[server]` and `[remote "origin"]`.
- Properties with `=` or `:`, such as `port = 3306` and `path: /usr/bin`.
- Keys with spaces, dots, and brackets, such as `user name` and `paths[]`.
- Keys without a value, such as `skip-name-resolve`.
- Comments that take a whole line and start with `;` or `#`.

## Syntax tree

```ini
[server]
port = 3306
```

```
Document
  Section
    SectionHeader("[", SectionName, "]")
    Property(Key, "=", Value)
```

| Node            | Matches                         | Highlight tag  |
| --------------- | ------------------------------- | -------------- |
| `Document`      | The whole file                  |                |
| `Section`       | A header and the lines below it |                |
| `SectionHeader` | `[server]`                      |                |
| `SectionName`   | `server`                        | `heading`      |
| `Property`      | `key = value`                   |                |
| `Key`           | `key`                           | `propertyName` |
| `Value`         | The rest of the line            | `string`       |
| `Comment`       | `; text` or `# text`            | `lineComment`  |

## Known limitations

INI has no single specification, and dialects disagree. This grammar makes these choices:

- A value is everything up to the end of the line. `;` and `#` inside a value do not start a comment.
- Values have no types. Numbers, booleans, and quoted strings are all `Value`.
- A `\` at the end of a line does not continue the value.
- `!` does not start a comment.

## Comparison

Compared on 2026-12-16 with `@codemirror/legacy-modes` 6.5.5, whose `properties` mode is ported from CodeMirror 5, and with `shiki` 4.6.1.

| Syntax                       | This package                            | CodeMirror legacy mode                  | Shiki                                         |
| ---------------------------- | --------------------------------------- | --------------------------------------- | --------------------------------------------- |
| `[core "x.y"]`               | Section name and brackets are separate  | The whole header is one token           | Section name and brackets are separate        |
| `key = a ; b`                | `a ; b` is the value                    | `a ; b` is the value                    | `; b` is a comment                            |
| `url = http://a.b/?q=1#frag` | One value                               | One value                               | `q` is a second key, and `#frag` is a comment |
| `path: /usr/bin`             | Key and value                           | Key and value                           | Not highlighted                               |
| `skip-name-resolve`          | Key                                     | Key                                     | Not highlighted                               |
| `key with space = 1`         | One key                                 | One key                                 | Only `space` is a key                         |
| `quoted = "a = b"`           | Value, quotes are not marked separately | Value, quotes are not marked separately | Quoted string                                 |
| `\` at the end of a line     | The next line is a new property         | The next line continues the value       | The next line is not highlighted              |
| Result                       | Syntax tree                             | Flat tokens                             | Flat tokens                                   |
