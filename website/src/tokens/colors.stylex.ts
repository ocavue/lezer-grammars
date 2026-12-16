import * as stylex from '@stylexjs/stylex'

import { media } from './media.stylex.ts'
import { darkPalette, lightPalette } from './palette.stylex.ts'

export const colors = stylex.defineVars({
  bgCanvas: { default: lightPalette.bgCanvas, [media.dark]: darkPalette.bgCanvas },
  bgSurface: { default: lightPalette.bgSurface, [media.dark]: darkPalette.bgSurface },
  bgSurfaceSubtle: {
    default: lightPalette.bgSurfaceSubtle,
    [media.dark]: darkPalette.bgSurfaceSubtle,
  },
  bgSurfaceElevated: {
    default: lightPalette.bgSurfaceElevated,
    [media.dark]: darkPalette.bgSurfaceElevated,
  },
  bgGlass: { default: lightPalette.bgGlass, [media.dark]: darkPalette.bgGlass },
  bgCard: { default: lightPalette.bgCard, [media.dark]: darkPalette.bgCard },
  bgCardHover: { default: lightPalette.bgCardHover, [media.dark]: darkPalette.bgCardHover },
  bgCodeSnippet: { default: lightPalette.bgCodeSnippet, [media.dark]: darkPalette.bgCodeSnippet },
  bgEditor: { default: lightPalette.bgEditor, [media.dark]: darkPalette.bgEditor },
  bgEditorGutter: {
    default: lightPalette.bgEditorGutter,
    [media.dark]: darkPalette.bgEditorGutter,
  },
  bgEditorActiveLine: {
    default: lightPalette.bgEditorActiveLine,
    [media.dark]: darkPalette.bgEditorActiveLine,
  },
  bgSelection: { default: lightPalette.bgSelection, [media.dark]: darkPalette.bgSelection },
  bgHover: { default: lightPalette.bgHover, [media.dark]: darkPalette.bgHover },
  bgAccentSubtle: {
    default: lightPalette.bgAccentSubtle,
    [media.dark]: darkPalette.bgAccentSubtle,
  },
  bgAccentHover: { default: lightPalette.bgAccentHover, [media.dark]: darkPalette.bgAccentHover },
  bgErrorSubtle: { default: lightPalette.bgErrorSubtle, [media.dark]: darkPalette.bgErrorSubtle },
  bgErrorHover: { default: lightPalette.bgErrorHover, [media.dark]: darkPalette.bgErrorHover },
  bgSuccessSubtle: {
    default: lightPalette.bgSuccessSubtle,
    [media.dark]: darkPalette.bgSuccessSubtle,
  },
  bgTreeHighlight: {
    default: lightPalette.bgTreeHighlight,
    [media.dark]: darkPalette.bgTreeHighlight,
  },
  bgBackdrop: { default: lightPalette.bgBackdrop, [media.dark]: darkPalette.bgBackdrop },

  heroGlowPrimary: {
    default: lightPalette.heroGlowPrimary,
    [media.dark]: darkPalette.heroGlowPrimary,
  },
  heroGlowSecondary: {
    default: lightPalette.heroGlowSecondary,
    [media.dark]: darkPalette.heroGlowSecondary,
  },
  bgDotGrid: { default: lightPalette.bgDotGrid, [media.dark]: darkPalette.bgDotGrid },
  gradientHeadline: {
    default: lightPalette.gradientHeadline,
    [media.dark]: darkPalette.gradientHeadline,
  },

  textPrimary: { default: lightPalette.textPrimary, [media.dark]: darkPalette.textPrimary },
  textSecondary: { default: lightPalette.textSecondary, [media.dark]: darkPalette.textSecondary },
  textTertiary: { default: lightPalette.textTertiary, [media.dark]: darkPalette.textTertiary },
  textInverse: { default: lightPalette.textInverse, [media.dark]: darkPalette.textInverse },
  textAccent: { default: lightPalette.textAccent, [media.dark]: darkPalette.textAccent },
  textError: { default: lightPalette.textError, [media.dark]: darkPalette.textError },
  textSuccess: { default: lightPalette.textSuccess, [media.dark]: darkPalette.textSuccess },

  borderSubtle: { default: lightPalette.borderSubtle, [media.dark]: darkPalette.borderSubtle },
  borderDefault: { default: lightPalette.borderDefault, [media.dark]: darkPalette.borderDefault },
  borderStrong: { default: lightPalette.borderStrong, [media.dark]: darkPalette.borderStrong },
  borderAccent: { default: lightPalette.borderAccent, [media.dark]: darkPalette.borderAccent },
  borderError: { default: lightPalette.borderError, [media.dark]: darkPalette.borderError },

  accent: { default: lightPalette.accent, [media.dark]: darkPalette.accent },
  accentHover: { default: lightPalette.accentHover, [media.dark]: darkPalette.accentHover },

  dotRed: { default: lightPalette.dotRed, [media.dark]: darkPalette.dotRed },
  dotYellow: { default: lightPalette.dotYellow, [media.dark]: darkPalette.dotYellow },
  dotGreen: { default: lightPalette.dotGreen, [media.dark]: darkPalette.dotGreen },

  syntaxKeyword: { default: lightPalette.syntaxKeyword, [media.dark]: darkPalette.syntaxKeyword },
  syntaxControl: { default: lightPalette.syntaxControl, [media.dark]: darkPalette.syntaxControl },
  syntaxOperator: {
    default: lightPalette.syntaxOperator,
    [media.dark]: darkPalette.syntaxOperator,
  },
  syntaxString: { default: lightPalette.syntaxString, [media.dark]: darkPalette.syntaxString },
  syntaxNumber: { default: lightPalette.syntaxNumber, [media.dark]: darkPalette.syntaxNumber },
  syntaxBool: { default: lightPalette.syntaxBool, [media.dark]: darkPalette.syntaxBool },
  syntaxComment: { default: lightPalette.syntaxComment, [media.dark]: darkPalette.syntaxComment },
  syntaxVariable: {
    default: lightPalette.syntaxVariable,
    [media.dark]: darkPalette.syntaxVariable,
  },
  syntaxVariableSpecial: {
    default: lightPalette.syntaxVariableSpecial,
    [media.dark]: darkPalette.syntaxVariableSpecial,
  },
  syntaxConstant: {
    default: lightPalette.syntaxConstant,
    [media.dark]: darkPalette.syntaxConstant,
  },
  syntaxProperty: {
    default: lightPalette.syntaxProperty,
    [media.dark]: darkPalette.syntaxProperty,
  },
  syntaxFunction: {
    default: lightPalette.syntaxFunction,
    [media.dark]: darkPalette.syntaxFunction,
  },
  syntaxType: { default: lightPalette.syntaxType, [media.dark]: darkPalette.syntaxType },
  syntaxTag: { default: lightPalette.syntaxTag, [media.dark]: darkPalette.syntaxTag },
  syntaxAttribute: {
    default: lightPalette.syntaxAttribute,
    [media.dark]: darkPalette.syntaxAttribute,
  },
  syntaxPunctuation: {
    default: lightPalette.syntaxPunctuation,
    [media.dark]: darkPalette.syntaxPunctuation,
  },
  syntaxRegexp: { default: lightPalette.syntaxRegexp, [media.dark]: darkPalette.syntaxRegexp },
  syntaxHeading: { default: lightPalette.syntaxHeading, [media.dark]: darkPalette.syntaxHeading },
  syntaxLink: { default: lightPalette.syntaxLink, [media.dark]: darkPalette.syntaxLink },
  syntaxMeta: { default: lightPalette.syntaxMeta, [media.dark]: darkPalette.syntaxMeta },
  syntaxInvalid: { default: lightPalette.syntaxInvalid, [media.dark]: darkPalette.syntaxInvalid },
  syntaxInserted: {
    default: lightPalette.syntaxInserted,
    [media.dark]: darkPalette.syntaxInserted,
  },
  syntaxDeleted: { default: lightPalette.syntaxDeleted, [media.dark]: darkPalette.syntaxDeleted },
  syntaxChanged: { default: lightPalette.syntaxChanged, [media.dark]: darkPalette.syntaxChanged },
})
