import * as stylex from '@stylexjs/stylex'

import { colors } from '../tokens/colors.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { BoltIcon, LayersIcon, PackageIcon, ShieldIcon } from './Icons.tsx'

const MOBILE = '@media (max-width: 760px)'

const styles = stylex.create({
  section: {
    width: '100%',
    maxWidth: spacing.containerMax,
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingTop: spacing.s32,
    paddingBottom: spacing.s20,
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    [MOBILE]: {
      paddingTop: spacing.s24,
      paddingBottom: spacing.s16,
      paddingLeft: spacing.s8,
      paddingRight: spacing.s8,
    },
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s4,
    marginBottom: spacing.s14,
  },
  eyebrow: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingWide,
    textTransform: 'uppercase',
    color: colors.textAccent,
  },
  heading: {
    margin: spacing.s0,
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeSection,
    fontWeight: typography.weightBold,
    letterSpacing: typography.trackingDisplay,
    lineHeight: typography.leadingTight,
    color: colors.textPrimary,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: spacing.s8,
    [MOBILE]: {
      gridTemplateColumns: '1fr',
      gap: spacing.s6,
    },
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s5,
    padding: spacing.s12,
    backgroundColor: colors.bgCard,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.xl,
    boxShadow: shadows.xs,
    [MOBILE]: {
      padding: spacing.s8,
    },
  },
  cardTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
  },
  iconBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s20,
    height: spacing.s20,
    borderRadius: radii.lg,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderAccent,
  },
  metaTag: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    backgroundColor: colors.bgSurfaceSubtle,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.full,
  },
  cardTitle: {
    margin: spacing.s0,
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeLg,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingTight,
    color: colors.textPrimary,
  },
  cardBody: {
    margin: spacing.s0,
    fontSize: typography.sizeMd,
    color: colors.textSecondary,
    lineHeight: typography.leadingRelaxed,
  },
  inlineCode: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textPrimary,
    backgroundColor: colors.bgCodeSnippet,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s2,
    borderRadius: radii.xs,
  },
  pillRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing.s3,
    marginTop: spacing.s2,
  },
  pill: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textSecondary,
    backgroundColor: colors.bgCodeSnippet,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.sm,
  },
  errorPill: {
    color: colors.textError,
    backgroundColor: colors.bgErrorSubtle,
    borderColor: colors.borderError,
  },
  validPill: {
    color: colors.textSuccess,
    backgroundColor: colors.bgSuccessSubtle,
  },
})

export function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="features-heading" {...stylex.props(styles.section)}>
      <div {...stylex.props(styles.header)}>
        <span {...stylex.props(styles.eyebrow)}>Why Lezer Grammars</span>
        <h2 id="features-heading" {...stylex.props(styles.heading)}>
          Built for real editors, not regex hacks.
        </h2>
      </div>

      <div {...stylex.props(styles.grid)}>
        <article {...stylex.props(styles.card)}>
          <div {...stylex.props(styles.cardTop)}>
            <span {...stylex.props(styles.iconBadge)}>
              <BoltIcon />
            </span>
            <span {...stylex.props(styles.metaTag)}>Incremental CST</span>
          </div>
          <h3 {...stylex.props(styles.cardTitle)}>Sub-millisecond incremental parsing</h3>
          <p {...stylex.props(styles.cardBody)}>
            Every grammar produces a full Lezer concrete syntax tree that reuses unchanged fragments
            as you type. Highlighting, folding, and structural queries stay instant on every
            keystroke.
          </p>
          <div {...stylex.props(styles.pillRow)}>
            <span {...stylex.props(styles.pill)}>TreeFragment reuse</span>
            <span {...stylex.props(styles.pill)}>Zero regex backtracking</span>
          </div>
        </article>

        <article {...stylex.props(styles.card)}>
          <div {...stylex.props(styles.cardTop)}>
            <span {...stylex.props(styles.iconBadge)}>
              <ShieldIcon />
            </span>
            <span {...stylex.props(styles.metaTag)}>Error Tolerant</span>
          </div>
          <h3 {...stylex.props(styles.cardTitle)}>Graceful recovery mid-edit</h3>
          <p {...stylex.props(styles.cardBody)}>
            Incomplete lines and syntax mistakes never break the rest of the file. Each custom
            grammar is snapshot-tested against broken inputs to verify clean recovery on the next
            line.
          </p>
          <div {...stylex.props(styles.pillRow)}>
            <span {...stylex.props(styles.pill, styles.errorPill)}>⚠ Error node isolated</span>
            <span {...stylex.props(styles.pill, styles.validPill)}>Next line stays valid</span>
          </div>
        </article>

        <article {...stylex.props(styles.card)}>
          <div {...stylex.props(styles.cardTop)}>
            <span {...stylex.props(styles.iconBadge)}>
              <PackageIcon />
            </span>
            <span {...stylex.props(styles.metaTag)}>Tree-Shakeable ESM</span>
          </div>
          <h3 {...stylex.props(styles.cardTitle)}>One package per language</h3>
          <p {...stylex.props(styles.cardBody)}>
            Install the umbrella package and import only the subpath you need, or install a single
            language package directly. Your app bundles zero grammars it never loads.
          </p>
          <div {...stylex.props(styles.pillRow)}>
            <span {...stylex.props(styles.pill)}>lezer-grammars/toml</span>
            <span {...stylex.props(styles.pill)}>@lezer-grammars/toml</span>
          </div>
        </article>

        <article {...stylex.props(styles.card)}>
          <div {...stylex.props(styles.cardTop)}>
            <span {...stylex.props(styles.iconBadge)}>
              <LayersIcon />
            </span>
            <span {...stylex.props(styles.metaTag)}>Standard Highlight Tags</span>
          </div>
          <h3 {...stylex.props(styles.cardTitle)}>Drop-in for CodeMirror &amp; ProseMirror</h3>
          <p {...stylex.props(styles.cardBody)}>
            Every parser attaches standard{' '}
            <code {...stylex.props(styles.inlineCode)}>@lezer/highlight</code> style tags out of the
            box, ready for CodeMirror 6, ProseMirror code blocks, ProseKit, or static HTML
            highlighting.
          </p>
          <div {...stylex.props(styles.pillRow)}>
            <span {...stylex.props(styles.pill)}>CodeMirror 6</span>
            <span {...stylex.props(styles.pill)}>ProseMirror</span>
            <span {...stylex.props(styles.pill)}>ProseKit</span>
            <span {...stylex.props(styles.pill)}>@lezer/highlight</span>
          </div>
        </article>
      </div>
    </section>
  )
}
