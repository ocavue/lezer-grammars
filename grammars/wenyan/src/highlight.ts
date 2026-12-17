import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const wenyanHighlighting: NodePropSource = styleTags({
  'Comment!': tags.blockComment,
  String: tags.string,
  'VariableName HostName Answer': tags.variableName,
  'NamingStatement/VariableName ParameterGroup/VariableName': tags.definition(tags.variableName),
  'CallExpression/VariableName': tags.function(tags.variableName),
  Number: tags.number,
  Boolean: tags.bool,
  Type: tags.typeName,
  Punctuation: tags.separator,
  'ArithOp 所餘幾何': tags.arithmeticOperator,
  CompareOp: tags.compareOperator,
  'LogicOp 變': tags.logicOperator,
  '以名之曰 吾有 今有 有 名之曰 物之 或云 蓋謂': tags.definitionKeyword,
  '曰 昔之 今 EndAssignment 書之 施 取 以施 夫 充 銜 之 之長 其餘 Order 吾嘗觀 中 之書 方悟 之義 噫':
    tags.keyword,
  '欲行是術 必先得 是術曰 乃行是術曰 是謂 之術也 其物如是 之物也 若 若其然者 若其不然者 者 或若 若非 云云 也 不復存矣 凡 中之 為是 遍 恆為是 姑妄行此 如事不諧 豈 之禍歟 不知何禍歟 乃作罷 嗚呼 之禍 乃得 乃得矣 乃歸空無 乃止 乃止是遍':
    tags.controlKeyword,
})
