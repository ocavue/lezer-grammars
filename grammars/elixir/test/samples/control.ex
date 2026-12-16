if x, do: 1, else: 2

if x do
  :yes
else
  :no
end

unless ok?, do: raise "boom"

case value do
  {:ok, result} when is_list(result) -> result
  {:error, _} = err ->
    Logger.error("failed")
    err
  _ -> nil
end

cond do
  x > 10 -> :big
  true -> :small
end

with {:ok, a} <- fetch(:a),
     {:ok, b} <- fetch(:b) do
  a + b
else
  :error -> 0
end

receive do
  {:msg, body} -> body
after
  1_000 -> :timeout
end

try do
  risky()
rescue
  e in RuntimeError -> e
catch
  :exit, _ -> :exited
after
  cleanup()
end

for x <- 1..10, rem(x, 2) == 0, into: %{}, do: {x, x * x}

fn
  0 -> :zero
  n when n > 0 -> :positive
end

fn -> :ok end
