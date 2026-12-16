# @lezer-grammars/toml

A [TOML](https://toml.io/) 1.1 grammar for [Lezer](https://lezer.codemirror.net/), with syntax highlighting. TOML 1.1 includes all of TOML 1.0.

## Usage

```sh
npm install @lezer-grammars/toml
```

```ts
import { parser } from '@lezer-grammars/toml'

const tree = parser.parse('port = 3306')
```

With CodeMirror 6:

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/toml'

const toml = new LanguageSupport(LRLanguage.define({ parser }))
```

## Supported syntax

- Keys: bare (`a-b_1`), quoted (`"a b"`, `'a b'`), and dotted (`a."b.c".d`). Keys can look like values, as in `1979-05-27 = 1` and `true = 1`.
- Tables (`[a.b]`) and arrays of tables (`[[a.b]]`).
- Strings: basic, literal, and both multi-line forms, with escapes such as `\n`, `\u00E9`, and the line-ending backslash.
- Integers (`1_000`, `0xff`, `0o755`, `0b11`), floats (`1.5`, `5e+22`, `inf`, `nan`), and booleans.
- Dates and times: offset date-time, local date-time, local date, and local time.
- Arrays and inline tables, nested, with comments and line breaks inside.
- TOML 1.1 additions: line breaks and trailing commas in inline tables, the `\e` and `\xE9` escapes, and times without seconds (`07:32`).

## Syntax tree

```toml
[server]
port = 80 # http
```

```
Document
  Table
    TableHeader("[", Key(BareKey), "]")
    Pair(Key(BareKey), "=", Integer)
    Comment
```

| Node                                                        | Matches                         | Highlight tag                                   |
| ----------------------------------------------------------- | ------------------------------- | ----------------------------------------------- |
| `Document`                                                  | The whole file                  |                                                 |
| `Table`, `ArrayTable`                                       | A header and the pairs below it |                                                 |
| `TableHeader`                                               | `[a.b]` or `[[a.b]]`            |                                                 |
| `Pair`                                                      | `key = value`                   |                                                 |
| `Key`                                                       | `a.b.c`                         |                                                 |
| `BareKey`, `QuotedKey`                                      | One part of a key               | `propertyName`, or `heading` in a `TableHeader` |
| `String`                                                    | All four string forms           | `string`                                        |
| `Escape`                                                    | `\n`                            | `escape`                                        |
| `Integer`                                                   | `0xff`                          | `integer`                                       |
| `Float`                                                     | `1.5`, `inf`                    | `float`                                         |
| `Boolean`                                                   | `true`                          | `bool`                                          |
| `OffsetDateTime`, `LocalDateTime`, `LocalDate`, `LocalTime` | `1979-05-27`                    | `literal`                                       |
| `Array`, `InlineTable`                                      | `[1, 2]`, `{ x = 1 }`           |                                                 |
| `Comment`                                                   | `# text`                        | `lineComment`                                   |

## Known limitations

The parser reads syntax only. It accepts these invalid files without an error node:

- Duplicate keys and tables that are defined twice.
- Dates and times that do not exist, such as `2021-02-30`.
- Leading zeros in numbers, such as `007`.
- Control characters in strings and comments.
- Unicode escapes that are out of range, such as `\UFFFFFFFF`.
- Spaces between the brackets of an array of tables, as in `[ [a] ]`.

After an array without a closing `]`, the following lines are read as part of that array until the next `]`.

## Comparison

Compared on 2026-12-16 with `@codemirror/legacy-modes` 6.5.5, whose TOML mode is ported from CodeMirror 5, and with `shiki` 4.6.1.

| Syntax                                          | This package               | CodeMirror legacy mode             | Shiki                             |
| ----------------------------------------------- | -------------------------- | ---------------------------------- | --------------------------------- |
| `[servers.alpha]`                               | Each key part is a heading | The whole line is one `atom` token | Each key part is a section name   |
| `1979-05-27`                                    | Date                       | Number                             | Date                              |
| `07:32` (TOML 1.1)                              | Time                       | Two numbers, `07` and `32`         | Number `0`, then an invalid token |
| `0xDEADBEEF`                                    | Number                     | Only the first `0` is a number     | Number                            |
| `5e+22`                                         | Number                     | Two numbers, `5` and `22`          | Number                            |
| `inf`                                           | Number                     | Not highlighted                    | Number                            |
| `"\xE9 \e"` (TOML 1.1)                          | Two escapes                | String, escapes are not marked     | Marked as illegal escapes         |
| `"\q"` (invalid)                                | String with an error node  | String                             | Marked as an illegal escape       |
| Comment in a multi-line inline table (TOML 1.1) | Comment                    | Comment                            | Not highlighted as a comment      |
| Result                                          | Syntax tree                | Flat tokens                        | Flat tokens                       |

## Credits

This grammar is written for this package. It builds on the work of other people:

- The [TOML specification](https://toml.io/en/v1.1.0) by Tom Preston-Werner, Pradyun Gedam, and others.
- [toml-test](https://github.com/toml-lang/toml-test) by the TOML authors (MIT). We run the parser on its files. The files are not part of this repository.
- [tree-sitter-toml](https://github.com/tree-sitter-grammars/tree-sitter-toml) by Ika (MIT). We used it as a reference for the syntax tree.
- `test/samples/Cargo.toml` is copied from [thiserror](https://github.com/dtolnay/thiserror) at [`03042ac`](https://github.com/dtolnay/thiserror/blob/03042ace0b96464ee6a5798763cda772a06b1259/Cargo.toml) by David Tolnay (MIT OR Apache-2.0, used under MIT).
- `test/samples/pyproject.toml` is the start of the file from [tomli](https://github.com/hukkin/tomli) at [`43a86ad`](https://github.com/hukkin/tomli/blob/43a86ade8b795c6ef9b4ec53372a607cd1ed426f/pyproject.toml) by Taneli Hukkinen (MIT).

<details>
<summary>License of thiserror</summary>

```text
Permission is hereby granted, free of charge, to any
person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the
Software without restriction, including without
limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software
is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice
shall be included in all copies or substantial portions
of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF
ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT
SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR
IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
```

</details>

<details>
<summary>License of tomli</summary>

```text
MIT License

Copyright (c) 2021 Taneli Hukkinen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>
