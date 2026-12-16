import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import {
  bracketMatching,
  defineLanguageFacet,
  indentOnInput,
  Language,
  LanguageSupport,
  syntaxHighlighting,
} from '@codemirror/language'
import {
  Compartment,
  EditorSelection,
  EditorState,
  type Extension,
  StateEffect,
  StateField,
} from '@codemirror/state'
import {
  Decoration,
  type DecorationSet,
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view'
import type { Parser, Tree } from '@lezer/common'
import * as stylex from '@stylexjs/stylex'
import { useEffect, useRef } from 'react'

import { createEditorTheme, editorDecorationStyles } from '../editor/editor-theme.ts'
import { createStylexHighlighter } from '../editor/syntax-highlight.ts'

export interface HighlightRange {
  from: number
  to: number
}

export interface SelectionRequest {
  from: number
  to: number
  nonce: number
}

export interface EditorCursorInfo {
  line: number
  col: number
  pos: number
}

export interface ParseResult {
  tree: Tree
  parseTimeMs: number
}

interface CodeEditorProps {
  value: string
  languageId: string
  languageName: string
  parser: Parser | null
  lineWrapping: boolean
  highlightedRange: HighlightRange | null
  selectionRequest: SelectionRequest | null
  onChange: (nextValue: string) => void
  onParse: (result: ParseResult) => void
  onCursorChange: (cursor: EditorCursorInfo) => void
}

const setHoverRange = StateEffect.define<HighlightRange | null>()

function createHoverHighlightField(): StateField<DecorationSet> {
  const hoverMarkClass = stylex.props(editorDecorationStyles.hoverHighlight).className ?? ''
  const hoverMark = Decoration.mark({ class: hoverMarkClass })

  return StateField.define<DecorationSet>({
    create() {
      return Decoration.none
    },
    update(decorations, transaction) {
      let next = decorations.map(transaction.changes)
      for (const effect of transaction.effects) {
        if (effect.is(setHoverRange)) {
          const range = effect.value
          if (!range || range.from >= range.to) {
            next = Decoration.none
          } else {
            const docLen = transaction.state.doc.length
            const from = Math.max(0, Math.min(range.from, docLen))
            const to = Math.max(from, Math.min(range.to, docLen))
            next = from < to ? Decoration.set([hoverMark.range(from, to)]) : Decoration.none
          }
        }
      }
      return next
    },
    provide: (field) => EditorView.decorations.from(field),
  })
}

function buildLanguageExtension(parser: Parser | null, languageId: string): Extension {
  if (!parser) return []
  const facet = defineLanguageFacet({})
  const language = new Language(facet, parser, [], languageId)
  return new LanguageSupport(language)
}

function runTimedParse(parser: Parser, doc: string): ParseResult {
  const start = performance.now()
  const tree = parser.parse(doc)
  const parseTimeMs = performance.now() - start
  return { tree, parseTimeMs }
}

const styles = stylex.create({
  host: {
    position: 'relative',
    width: '100%',
    height: '100%',
    minHeight: 0,
    overflow: 'hidden',
  },
})

export function CodeEditor({
  value,
  languageId,
  languageName,
  parser,
  lineWrapping,
  highlightedRange,
  selectionRequest,
  onChange,
  onParse,
  onCursorChange,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const languageCompartmentRef = useRef(new Compartment())
  const wrapCompartmentRef = useRef(new Compartment())
  const ariaCompartmentRef = useRef(new Compartment())
  const parserRef = useRef<Parser | null>(parser)
  const onChangeRef = useRef(onChange)
  const onParseRef = useRef(onParse)
  const onCursorChangeRef = useRef(onCursorChange)
  const lastExternalValueRef = useRef(value)

  useEffect(() => {
    onChangeRef.current = onChange
    onParseRef.current = onParse
    onCursorChangeRef.current = onCursorChange
  }, [onChange, onParse, onCursorChange])

  useEffect(() => {
    parserRef.current = parser
  }, [parser])

  useEffect(() => {
    const host = containerRef.current
    if (!host) return

    const languageCompartment = languageCompartmentRef.current
    const wrapCompartment = wrapCompartmentRef.current
    const ariaCompartment = ariaCompartmentRef.current
    const highlighter = createStylexHighlighter()
    const editorTheme = createEditorTheme()
    const hoverField = createHoverHighlightField()

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const nextDoc = update.state.doc.toString()
        lastExternalValueRef.current = nextDoc
        onChangeRef.current(nextDoc)
        const activeParser = parserRef.current
        if (activeParser) {
          onParseRef.current(runTimedParse(activeParser, nextDoc))
        }
      }

      if (update.selectionSet || update.docChanged) {
        const head = update.state.selection.main.head
        const line = update.state.doc.lineAt(head)
        onCursorChangeRef.current({
          line: line.number,
          col: head - line.from + 1,
          pos: head,
        })
      }
    })

    const state = EditorState.create({
      doc: lastExternalValueRef.current,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        syntaxHighlighting(highlighter),
        editorTheme,
        hoverField,
        languageCompartment.of(buildLanguageExtension(parserRef.current, languageId)),
        wrapCompartment.of(lineWrapping ? EditorView.lineWrapping : []),
        ariaCompartment.of(
          EditorView.contentAttributes.of({
            'aria-label': `${languageName} code editor`,
            spellcheck: 'false',
          }),
        ),
        updateListener,
      ],
    })

    const view = new EditorView({
      state,
      parent: host,
    })
    viewRef.current = view

    const initialHead = view.state.selection.main.head
    const initialLine = view.state.doc.lineAt(initialHead)
    onCursorChangeRef.current({
      line: initialLine.number,
      col: initialHead - initialLine.from + 1,
      pos: initialHead,
    })

    if (parserRef.current) {
      onParseRef.current(runTimedParse(parserRef.current, view.state.doc.toString()))
    }

    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: languageCompartmentRef.current.reconfigure(
        buildLanguageExtension(parser, languageId),
      ),
    })
    if (parser) {
      onParseRef.current(runTimedParse(parser, view.state.doc.toString()))
    }
  }, [parser, languageId])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: ariaCompartmentRef.current.reconfigure(
        EditorView.contentAttributes.of({
          'aria-label': `${languageName} code editor`,
          spellcheck: 'false',
        }),
      ),
    })
  }, [languageName])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: wrapCompartmentRef.current.reconfigure(lineWrapping ? EditorView.lineWrapping : []),
    })
  }, [lineWrapping])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const currentDoc = view.state.doc.toString()
    if (value !== currentDoc) {
      lastExternalValueRef.current = value
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
        selection: EditorSelection.cursor(0),
        scrollIntoView: true,
      })
    }
  }, [value])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: setHoverRange.of(highlightedRange),
    })
  }, [highlightedRange])

  useEffect(() => {
    const view = viewRef.current
    if (!view || !selectionRequest) return
    const docLen = view.state.doc.length
    const from = Math.max(0, Math.min(selectionRequest.from, docLen))
    const to = Math.max(from, Math.min(selectionRequest.to, docLen))
    view.dispatch({
      selection: EditorSelection.range(from, to),
      scrollIntoView: true,
    })
    view.focus()
  }, [selectionRequest])

  return <div ref={containerRef} {...stylex.props(styles.host)} />
}
