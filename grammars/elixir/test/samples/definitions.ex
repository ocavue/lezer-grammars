defmodule Shape.Circle do
  @moduledoc false
  @behaviour Shape
  @enforce_keys [:radius]
  defstruct [:radius, color: :red]

  @type t :: %__MODULE__{radius: number, color: atom}
  @callback area(t) :: float

  use GenServer
  require Logger
  alias Shape.{Square, Triangle}

  @impl true
  def area(%__MODULE__{radius: r}), do: :math.pi() * r * r

  def scale(circle, factor \\ 1)
  def scale(%{radius: r} = circle, factor) when factor > 0 do
    %{circle | radius: r * factor}
  end

  defp secret, do: 42

  defmacro unless_(condition, do: block) do
    quote do
      if !unquote(condition), do: unquote(block)
    end
  end

  defguard is_even(n) when rem(n, 2) == 0

  defdelegate size(c), to: Shape
end

defprotocol Size do
  def size(data)
end

defimpl Size, for: BitString do
  def size(string), do: byte_size(string)
end

defmodule MyError do
  defexception message: "default"
end
