/// <reference types="astro/client" />

declare module 'virtual:lezer-grammars' {
  import type { Parser } from '@lezer/common'

  export type GrammarOrigin = 'custom' | 'official'

  export interface GrammarMeta {
    id: string
    name: string
    packageName: string
    importPath: string
    description: string
    origin: GrammarOrigin
    upstream: string | null
    extensions: string[]
    sampleNames: string[]
    defaultSampleName: string
    githubPath: string
  }

  export interface GrammarSample {
    name: string
    content: string
    isErrorSample: boolean
  }

  export interface ParserModule {
    parser: Parser
  }

  export const grammars: readonly GrammarMeta[]
  export const defaultGrammarId: string
  export const initialSamples: Readonly<Record<string, readonly GrammarSample[]>>
  export const loadParser: (id: string) => Promise<ParserModule>
  export const loadSamples: (id: string) => Promise<readonly GrammarSample[]>
}
