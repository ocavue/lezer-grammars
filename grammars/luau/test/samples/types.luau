type Map<T = string> = {[string]: T}
export type Result<T> = {ok: true, value: T} | {ok: false, reason: "empty"}
type Handler = <T, A...>(item: T, A...) -> (T, A...)
type View = {read id: number} & Model.Info<Map<number>>
local value: typeof(workspace) = source :: any
local item = record :: View & {tag: string}
local key = raw :: string | number
