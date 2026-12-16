import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import {
  bracketMatching,
  defineLanguageFacet,
  ensureSyntaxTree,
  indentOnInput,
  Language,
  LanguageSupport,
  syntaxHighlighting,
  syntaxTree,
} from '@codemirror/language'
import {
  Annotation,
  Compartment,
  EditorSelection,
  EditorState,
  type Extension,
  StateEffect,
  StateField,
  type TransactionSpec,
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
import { createTimedParser } from '../editor/timed-parser.ts'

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
  doc: string
  parseTimeMs: number
}

interface CodeEditorProps {
  value: string
  languageId: string
  languageName: string
  parser: Parser | null
  lineWrapping: boolean
  inspectTree: boolean
  resetNonce: number
  highlightedRange: HighlightRange | null
  selectionRequest: SelectionRequest | null
  onChange: (nextValue: string) => void
  onParse: (result: ParseResult) => void
  onCursorChange: (cursor: EditorCursorInfo) => void
  onMount?: () => void
}

const setHoverRange = StateEffect.define<HighlightRange | null>()
const externalUpdateAnnotation = Annotation.define<boolean>()

function resolveHoverSpan(
  range: HighlightRange,
  docLen: number,
): { from: number; to: number } | null {
  if (docLen === 0) return null
  const clampedFrom = Math.max(0, Math.min(range.from, docLen))
  const clampedTo = Math.max(clampedFrom, Math.min(range.to, docLen))
  if (clampedFrom < clampedTo) {
    return { from: clampedFrom, to: clampedTo }
  }
  if (clampedFrom < docLen) {
    return { from: clampedFrom, to: clampedFrom + 1 }
  }
  return { from: Math.max(0, docLen - 1), to: docLen }
}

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
          if (!range) {
            next = Decoration.none
          } else {
            const span = resolveHoverSpan(range, transaction.state.doc.length)
            next = span ? Decoration.set([hoverMark.range(span.from, span.to)]) : Decoration.none
          }
        }
      }
      return next
    },
    provide: (field) => EditorView.decorations.from(field),
  })
}

function buildLanguageExtension(
  parser: Parser | null,
  languageId: string,
  onTiming: (durationMs: number) => void,
): Extension {
  if (!parser) return []
  const timedParser = createTimedParser(parser, onTiming)
  const facet = defineLanguageFacet({})
  const language = new Language(facet, timedParser, [], languageId)
  return new LanguageSupport(language)
}

function extractTree(state: EditorState, fullTree: boolean): Tree {
  if (fullTree) {
    return ensureSyntaxTree(state, state.doc.length, 50) ?? syntaxTree(state)
  }
  return syntaxTree(state)
}

const styles = stylex.create({
  host: {
    position: 'relative',
    width: '100%',
    height: '100%',
    minHeight: 0,
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
})

export function CodeEditor({
  value,
  languageId,
  languageName,
  parser,
  lineWrapping,
  inspectTree,
  resetNonce,
  highlightedRange,
  selectionRequest,
  onChange,
  onParse,
  onCursorChange,
  onMount,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const languageCompartmentRef = useRef(new Compartment())
  const historyCompartmentRef = useRef(new Compartment())
  const wrapCompartmentRef = useRef(new Compartment())
  const ariaCompartmentRef = useRef(new Compartment())

  const parserRef = useRef<Parser | null>(parser)
  const inspectTreeRef = useRef(inspectTree)
  const lastParseTimeRef = useRef(0)
  const lastTreeRef = useRef<Tree | null>(null)

  const initialValueRef = useRef(value)
  const initialLanguageIdRef = useRef(languageId)
  const initialLanguageNameRef = useRef(languageName)
  const initialLineWrappingRef = useRef(lineWrapping)

  const appliedParserRef = useRef<Parser | null>(parser)
  const appliedLanguageIdRef = useRef<string>(languageId)
  const appliedLanguageNameRef = useRef<string>(languageName)
  const appliedLineWrappingRef = useRef<boolean>(lineWrapping)
  const appliedHoverRangeRef = useRef<HighlightRange | null>(highlightedRange)
  const appliedResetNonceRef = useRef<number>(resetNonce)

  const onChangeRef = useRef(onChange)
  const onParseRef = useRef(onParse)
  const onCursorChangeRef = useRef(onCursorChange)
  const onMountRef = useRef(onMount)

  useEffect(() => {
    onChangeRef.current = onChange
    onParseRef.current = onParse
    onCursorChangeRef.current = onCursorChange
    onMountRef.current = onMount
  }, [onChange, onParse, onCursorChange, onMount])

  useEffect(() => {
    parserRef.current = parser
  }, [parser])

  useEffect(() => {
    inspectTreeRef.current = inspectTree
    const view = viewRef.current
    if (!view || !inspectTree || !parserRef.current) return
    const tree = extractTree(view.state, true)
    if (tree.length > 0 || view.state.doc.length === 0) {
      lastTreeRef.current = tree
      onParseRef.current({
        tree,
        doc: view.state.doc.toString(),
        parseTimeMs: lastParseTimeRef.current,
      })
    }
  }, [inspectTree])

  useEffect(() => {
    const host = containerRef.current
    if (!host) return

    const languageCompartment = languageCompartmentRef.current
    const historyCompartment = historyCompartmentRef.current
    const wrapCompartment = wrapCompartmentRef.current
    const ariaCompartment = ariaCompartmentRef.current
    const highlighter = createStylexHighlighter()
    const editorTheme = createEditorTheme()
    const hoverField = createHoverHighlightField()

    const emitParseIfChanged = (state: EditorState, force = false): void => {
      if (!parserRef.current) return
      const tree = extractTree(state, inspectTreeRef.current)
      if (!force && tree === lastTreeRef.current) return
      lastTreeRef.current = tree
      onParseRef.current({
        tree,
        doc: state.doc.toString(),
        parseTimeMs: lastParseTimeRef.current,
      })
    }

    const updateListener = EditorView.updateListener.of((update) => {
      const isExternal = update.transactions.some((tr) => tr.annotation(externalUpdateAnnotation))

      if (update.docChanged && !isExternal) {
        onChangeRef.current(update.state.doc.toString())
      }

      if (parserRef.current) {
        const currentTree = syntaxTree(update.state)
        if (update.docChanged || isExternal || currentTree !== lastTreeRef.current) {
          emitParseIfChanged(update.state, update.docChanged || isExternal)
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
      doc: initialValueRef.current,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        historyCompartment.of(history()),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        syntaxHighlighting(highlighter),
        editorTheme,
        hoverField,
        languageCompartment.of(
          buildLanguageExtension(parserRef.current, initialLanguageIdRef.current, (ms) => {
            lastParseTimeRef.current = ms
          }),
        ),
        wrapCompartment.of(initialLineWrappingRef.current ? EditorView.lineWrapping : []),
        ariaCompartment.of(
          EditorView.contentAttributes.of({
            'aria-label': `${initialLanguageNameRef.current} code editor`,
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

    emitParseIfChanged(view.state, true)
    onMountRef.current?.()

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        view.requestMeasure()
      })
      resizeObserver.observe(host)
    }

    let cancelled = false
    if ('fonts' in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          view.requestMeasure()
        }
      })
    }

    return () => {
      cancelled = true
      resizeObserver?.disconnect()
      view.destroy()
      viewRef.current = null
      lastTreeRef.current = null
    }
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return

    const languageChanged =
      parser !== appliedParserRef.current || languageId !== appliedLanguageIdRef.current
    const resetRequested = resetNonce !== appliedResetNonceRef.current
    const currentDoc = view.state.doc.toString()
    const docDiffers = value !== currentDoc

    if (!languageChanged && !resetRequested && !docDiffers) {
      return
    }

    appliedParserRef.current = parser
    appliedLanguageIdRef.current = languageId
    appliedResetNonceRef.current = resetNonce

    const effects: StateEffect<unknown>[] = []
    if (languageChanged) {
      lastTreeRef.current = null
      effects.push(
        languageCompartmentRef.current.reconfigure(
          buildLanguageExtension(parser, languageId, (ms) => {
            lastParseTimeRef.current = ms
          }),
        ),
      )
    }

    if (languageChanged || resetRequested) {
      effects.push(historyCompartmentRef.current.reconfigure(history()))
    }

    const spec: TransactionSpec = {
      annotations: externalUpdateAnnotation.of(true),
    }
    if (effects.length > 0) {
      spec.effects = effects
    }
    if (docDiffers) {
      spec.changes = { from: 0, to: currentDoc.length, insert: value }
      spec.selection = EditorSelection.cursor(0)
    }

    view.dispatch(spec)
    if (docDiffers) {
      view.scrollDOM.scrollTop = 0
      view.scrollDOM.scrollLeft = 0
    }
  }, [parser, languageId, value, resetNonce])

  useEffect(() => {
    const view = viewRef.current
    if (!view || languageName === appliedLanguageNameRef.current) return
    appliedLanguageNameRef.current = languageName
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
    if (!view || lineWrapping === appliedLineWrappingRef.current) return
    appliedLineWrappingRef.current = lineWrapping
    view.dispatch({
      effects: wrapCompartmentRef.current.reconfigure(lineWrapping ? EditorView.lineWrapping : []),
    })
    view.requestMeasure()
  }, [lineWrapping])

  useEffect(() => {
    const view = viewRef.current
    if (!view || highlightedRange === appliedHoverRangeRef.current) return
    appliedHoverRangeRef.current = highlightedRange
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
