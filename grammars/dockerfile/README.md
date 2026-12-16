# @lezer-grammars/dockerfile

A [Dockerfile](https://docs.docker.com/reference/dockerfile/) grammar for [Lezer](https://lezer.codemirror.net/), with syntax highlighting.

## Usage

```sh
npm install @lezer-grammars/dockerfile
```

```ts
import { parser } from '@lezer-grammars/dockerfile'

const tree = parser.parse('FROM node:24 AS build')
```

With CodeMirror 6:

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dockerfile'

const dockerfile = new LanguageSupport(LRLanguage.define({ parser }))
```

The shell code in `RUN`, `CMD`, and `ENTRYPOINT` is one `ShellCommand` node. Use `parseMixed` to parse it with another parser, for example the shell mode of CodeMirror:

```ts
import { StreamLanguage } from '@codemirror/language'
import { shell } from '@codemirror/legacy-modes/mode/shell'
import { parser } from '@lezer-grammars/dockerfile'
import { parseMixed } from '@lezer/common'

const shellParser = StreamLanguage.define(shell).parser

const mixedParser = parser.configure({
  wrap: parseMixed((node) => (node.name === 'ShellCommand' ? { parser: shellParser } : null)),
})
```

## Supported syntax

- All instructions, in upper or lower case: `ADD`, `ARG`, `CMD`, `COPY`, `ENTRYPOINT`, `ENV`, `EXPOSE`, `FROM`, `HEALTHCHECK`, `LABEL`, `MAINTAINER`, `ONBUILD`, `RUN`, `SHELL`, `STOPSIGNAL`, `USER`, `VOLUME`, and `WORKDIR`.
- Parser directives at the start of the file: `# syntax=`, `# escape=`, and `# check=`. After `` # escape=` ``, the backtick continues a line instead of the backslash.
- Line continuations, with comments and empty lines between the lines.
- Here-documents in `RUN`, `COPY`, and `ADD`: `<<EOF`, `<<-EOF`, `<<"EOF"`, and several on one line.
- Image references with a registry, port, tag, and digest: `localhost:5000/app:1.2@sha256:ab12`.
- Flags: `--platform=linux/amd64` and `--mount=type=cache,target=/root/.cache`.
- The JSON form (`CMD ["node", "app.js"]`). As in Docker, an argument that is not a valid JSON array of strings is read as a shell command.
- `ENV` and `LABEL` with `key=value` pairs, and the old form `ENV key value`.
- Variables: `$NAME` and `${NAME:-default}`.

## Syntax tree

```dockerfile
FROM node:24 AS build
COPY --chown=app . /app
RUN npm ci
```

```
Document
  FromInstruction(Keyword, Image(ImageName, ImageTag(":")), Keyword, StageName)
  CopyInstruction(Keyword, Flag(FlagName, "=", Value), Value, Value)
  RunInstruction(Keyword, ShellCommand)
```

| Node                                           | Matches                                             | Highlight tag                             |
| ---------------------------------------------- | --------------------------------------------------- | ----------------------------------------- |
| `Document`                                     | The whole file                                      |                                           |
| `Directive`                                    | `# escape=\`                                        | `meta`                                    |
| `DirectiveName`, `DirectiveValue`              | `escape`, `\`                                       | `meta`                                    |
| `FromInstruction`, `RunInstruction`, and so on | One instruction. All are in the group `Instruction` |                                           |
| `UnknownInstruction`, `InstructionName`        | A line that starts with another word                |                                           |
| `Keyword`                                      | `FROM`, `AS`, `NONE`                                | `keyword`                                 |
| `Flag`                                         | `--from=build`                                      |                                           |
| `FlagName`                                     | `--from`                                            | `attributeName`                           |
| `Image`                                        | `node:24@sha256:ab12`                               |                                           |
| `ImageName`, `ImageTag`, `ImageDigest`         | `node`, `:24`, `@sha256:ab12`                       | `string`                                  |
| `StageName`                                    | `build` in `AS build`                               | `labelName`                               |
| `Property`                                     | `key=value` in `ENV`, `LABEL`, and `ARG`            |                                           |
| `PropertyName`                                 | `key`                                               | `propertyName`                            |
| `Value`                                        | One argument                                        | `string`, or `attributeValue` in a `Flag` |
| `String`                                       | `"text"` or `'text'`                                | `string`                                  |
| `Variable`                                     | `$NAME`, `${NAME:-x}`                               | `special(variableName)`                   |
| `JsonArray`                                    | `["a", "b"]`                                        |                                           |
| `ShellCommand`                                 | The shell code of an instruction                    |                                           |
| `HeredocMarker`                                | `<<EOF`                                             | `labelName`                               |
| `Heredoc`                                      | The lines of a here-document                        |                                           |
| `HeredocContent`, `HeredocEnd`                 | The text, and the last line                         | `string`, `labelName`                     |
| `LineContinuation`                             | `\` at the end of a line                            | `escape`                                  |
| `Comment`                                      | `# text`                                            | `lineComment`                             |

## Known limitations

- Shell code is not parsed. Only strings, variables, and here-document markers are marked in it.
- The content of a here-document is plain text. Variables in it are not marked.
- Docker splits the arguments of `COPY` and `ADD` at every space, also inside quotes. This grammar reads `"a b"` as one argument. Use the JSON form for paths with spaces.
- The arguments of an instruction are not checked. `STOPSIGNAL` without a value has no error node.
- Templates such as `FROM alpine:{{ version }}` are not supported.

## Comparison

Compared on 2026-12-16 with `@codemirror/legacy-modes` 6.5.5, whose Dockerfile mode is ported from CodeMirror 5, and with `shiki` 4.6.1.

| Syntax                                | This package                                          | CodeMirror legacy mode | Shiki                |
| ------------------------------------- | ----------------------------------------------------- | ---------------------- | -------------------- |
| `` # escape=` ``                      | Directive. It changes the line continuation character | Comment                | Comment              |
| `FROM --platform=$P app:1 AS b`       | Flag, variable, image, tag, `AS`, and stage name      | Only `FROM`            | `FROM` and `AS`      |
| `ENV A=1 B="x $Y"`                    | Names, values, and the variable                       | `ENV` and the string   | `ENV` and the string |
| `RUN <<EOF` with the body `FROM body` | The body is a string                                  | `FROM` is a keyword    | `FROM` is a keyword  |
| `RUN <<EOF` with the body `# in body` | The body is a string                                  | Comment                | Comment              |
| `HEALTHCHECK CMD a`                   | Two keywords                                          | Only `HEALTHCHECK`     | Only `HEALTHCHECK`   |
| `ONBUILD RUN x`                       | Two keywords                                          | Only `ONBUILD`         | Two keywords         |
| `EXPOSE 80/tcp`                       | `80/tcp` is a value                                   | `80` is a number       | Not highlighted      |
| A comment between continued lines     | Comment                                               | Comment                | Comment              |
| Result                                | Syntax tree                                           | Flat tokens            | Flat tokens          |

## Credits

This grammar is written for this package. It builds on the work of other people:

- [BuildKit](https://github.com/moby/buildkit) by the BuildKit authors (Apache-2.0). The grammar follows the behavior of its [Dockerfile parser](https://github.com/moby/buildkit/tree/7a3662f/frontend/dockerfile/parser), and we compare our results with it on its test files. The files are not part of this repository.
- [tree-sitter-dockerfile](https://github.com/camdencheek/tree-sitter-dockerfile) by Camden Cheek (MIT). We used it as a reference for the syntax tree.
