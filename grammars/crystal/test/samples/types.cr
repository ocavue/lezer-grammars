module Cache
  alias Key = String | Symbol

  struct Entry(T)
    getter value : T?

    def initialize(@value : T?)
    end
  end

  enum State
    Ready
    Empty
  end
end
