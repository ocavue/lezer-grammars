defmodule MyApp.Accounts do
  @moduledoc """
  Functions to manage #{inspect(__MODULE__)} users.
  """

  alias MyApp.{Repo, User}
  import Ecto.Query, only: [from: 2]

  @default_role :member
  @spec list_active(keyword) :: [User.t()]
  def list_active(opts \\ []) do
    limit = Keyword.get(opts, :limit, 10)

    from(u in User, where: u.active == true, limit: ^limit)
    |> Repo.all()
    |> Enum.map(&normalize/1)
  end

  def create(%{"email" => email} = attrs) when is_binary(email) do
    with {:ok, user} <- Repo.insert(User.changeset(%User{}, attrs)),
         :ok <- notify(user) do
      {:ok, %{user | role: @default_role}}
    else
      {:error, reason} -> {:error, reason}
    end
  end

  defp normalize(%User{name: name} = user), do: %{user | name: String.trim(name)}

  defp notify(user) do
    case Mailer.send(user.email, ~s(Welcome!)) do
      :ok -> :ok
      _ -> IO.puts "could not send to #{user.email}"
    end
  end

  def slug(title), do: title |> String.downcase() |> String.replace(~r/[^a-z0-9]+/u, "-")
end
