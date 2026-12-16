# frozen_string_literal: true

require "json"

module Shop
  class Cart
    TAX_RATE = 0.08

    attr_reader :items

    def initialize(owner:, items: [])
      @owner = owner
      @items = items
    end

    def add(name, price, quantity = 1)
      raise ArgumentError, "bad price" unless price.positive?

      items << { name:, price:, quantity: }
      self
    end

    def total = subtotal * (1 + TAX_RATE)

    def subtotal
      items.sum { |item| item[:price] * item[:quantity] }
    end

    def summary
      lines = items.map do |item|
        format("%-8s x%d", item[:name], item[:quantity])
      end
      <<~TEXT
        Cart for #{@owner}:
        #{lines.join("\n")}
        Total: #{total.round(2)}
      TEXT
    end
  end
end

cart = Shop::Cart.new(owner: "Ada").add("tea", 4.5, 2)
puts cart.summary if cart.items.any? && cart.subtotal > 0
puts cart.to_json =~ /tea/ ? "found" : "missing"
