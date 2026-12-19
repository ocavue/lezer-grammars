---
'lezer-themes': minor
---

Themes now export `rules` instead of `styles`. A rule has the shape `{ tag, color, fontStyle, fontWeight, textDecoration }`, where `tag` is one or more `Tag` objects from `@lezer/highlight`. This is the input shape of `tagHighlighter` and of CodeMirror's `HighlightStyle.define`. `@lezer/highlight` is now a peer dependency, and `displayName` is always set. The `FontStyle`, `FontStyleValue`, `LezerTokenStyle`, and `LezerTagName` exports are removed.
