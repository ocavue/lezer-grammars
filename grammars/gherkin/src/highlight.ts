import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gherkinHighlighting: NodePropSource = styleTags({
  'FeatureKeyword RuleKeyword BackgroundKeyword ScenarioKeyword OutlineKeyword ExamplesKeyword StepKeyword':
    tags.keyword,
  'Comment Language': tags.lineComment,
  Tag: tags.annotation,
  Title: tags.heading,
  Parameter: tags.variableName,
  Number: tags.number,
  'String Content Cell': tags.string,
  MediaType: tags.typeName,
  'Pipe Fence': tags.punctuation,
})
