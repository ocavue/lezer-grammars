import type { Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

const words = new Map<string, number>([
  ['all', terms.AllKw],
  ['and', terms.AndKw],
  ['as', terms.AsKw],
  ['asc', terms.AscKw],
  ['ascending', terms.AscendingKw],
  ['by', terms.ByKw],
  ['call', terms.CallKw],
  ['case', terms.CaseKw],

  ['contains', terms.ContainsKw],

  ['create', terms.CreateKw],
  ['csv', terms.CsvKw],
  ['delete', terms.DeleteKw],
  ['desc', terms.DescKw],
  ['descending', terms.DescendingKw],
  ['detach', terms.DetachKw],
  ['distinct', terms.DistinctKw],
  ['else', terms.ElseKw],
  ['end', terms.EndKw],
  ['ends', terms.EndsKw],

  ['explain', terms.ExplainKw],
  ['fieldterminator', terms.FieldterminatorKw],
  ['foreach', terms.ForeachKw],
  ['from', terms.FromKw],
  ['headers', terms.HeadersKw],
  ['in', terms.InKw],
  ['is', terms.IsKw],
  ['limit', terms.LimitKw],
  ['load', terms.LoadKw],
  ['match', terms.MatchKw],
  ['merge', terms.MergeKw],
  ['not', terms.NotKw],
  ['offset', terms.OffsetKw],
  ['on', terms.OnKw],
  ['optional', terms.OptionalKw],
  ['or', terms.OrKw],
  ['order', terms.OrderKw],
  ['profile', terms.ProfileKw],
  ['remove', terms.RemoveKw],
  ['return', terms.ReturnKw],
  ['set', terms.SetKw],
  ['skip', terms.SkipKw],
  ['starts', terms.StartsKw],
  ['then', terms.ThenKw],
  ['union', terms.UnionKw],
  ['unwind', terms.UnwindKw],
  ['use', terms.UseKw],
  ['when', terms.WhenKw],
  ['where', terms.WhereKw],
  ['with', terms.WithKw],
  ['xor', terms.XorKw],
  ['yield', terms.YieldKw],
  ['true', terms.Boolean],
  ['false', terms.Boolean],
  ['null', terms.Null],
])

export function specialize(value: unknown, stack: unknown): number {
  const term = words.get(String(value).toLowerCase())
  return term !== undefined && (stack as Stack).canShift(term) ? term : -1
}

const subqueries = new Map<string, number>([
  ['collect', terms.CollectKw],
  ['count', terms.CountKw],
  ['exists', terms.ExistsKw],
])
export function subquery(value: unknown, _stack: unknown): number {
  return subqueries.get(String(value).toLowerCase()) ?? -1
}
