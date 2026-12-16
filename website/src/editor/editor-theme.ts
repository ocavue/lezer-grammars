import type { Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import * as stylex from '@stylexjs/stylex'

import { colors } from '../tokens/colors.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

export const editorDecorationStyles = stylex.create({
  hoverHighlight: {
    backgroundColor: colors.bgTreeHighlight,
    borderRadius: radii.xs,
    outlineWidth: spacing.borderWidth,
    outlineStyle: 'solid',
    outlineColor: colors.borderAccent,
  },
})

export function createEditorTheme(): Extension {
  return EditorView.theme({
    '&': {
      height: '100%',
      backgroundColor: colors.bgEditor,
      color: colors.textPrimary,
      fontFamily: typography.fontMono,
      fontSize: typography.sizeCode,
      lineHeight: typography.leadingCode,
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-scroller': {
      fontFamily: typography.fontMono,
      lineHeight: typography.leadingCode,
      overflow: 'auto',
      paddingTop: spacing.s6,
      paddingBottom: spacing.s12,
    },
    '.cm-content': {
      caretColor: colors.accent,
      paddingRight: spacing.s8,
      paddingLeft: spacing.s2,
      minHeight: spacing.editorMinHeight,
    },
    '.cm-line': {
      paddingLeft: spacing.s4,
      paddingRight: spacing.s4,
    },
    '.cm-gutters': {
      backgroundColor: colors.bgEditorGutter,
      color: colors.textTertiary,
      borderRight: `${spacing.borderWidth} solid ${colors.borderSubtle}`,
      paddingRight: spacing.s2,
      paddingLeft: spacing.s2,
      userSelect: 'none',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      paddingLeft: spacing.s4,
      paddingRight: spacing.s5,
      minWidth: spacing.s16,
      fontSize: typography.sizeXs,
      lineHeight: typography.leadingCode,
    },
    '.cm-activeLineGutter': {
      backgroundColor: colors.bgEditorActiveLine,
      color: colors.textPrimary,
    },
    '.cm-activeLine': {
      backgroundColor: colors.bgEditorActiveLine,
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: colors.accent,
      borderLeftWidth: spacing.borderWidthStrong,
    },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
      {
        backgroundColor: colors.bgSelection,
      },
    '.cm-matchingBracket': {
      backgroundColor: colors.bgAccentSubtle,
      outline: `${spacing.borderWidth} solid ${colors.borderAccent}`,
      borderRadius: radii.xs,
    },
    '.cm-nonmatchingBracket': {
      backgroundColor: colors.bgErrorSubtle,
      outline: `${spacing.borderWidth} solid ${colors.borderError}`,
      borderRadius: radii.xs,
    },
  })
}
