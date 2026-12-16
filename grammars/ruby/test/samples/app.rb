# frozen_string_literal: true

require "json"
require_relative "lib/store"

module Inventory
  class Report
    HEADER = "Inventory report"

    attr_reader :items

    def initialize(items = [])
      @items = items
    end

    def add(name, quantity: 1, price: 0.0)
      raise ArgumentError, "empty name" if name.to_s.empty?

      items << { name:, quantity:, price: }
      self
    end

    def total
      items.sum { |item| item[:quantity] * item[:price] }
    end

    def low_stock(threshold = 5)
      items.select { |item| item[:quantity] < threshold }
           .map { |item| item[:name] }
    end

    def to_s
      lines = items.map do |item|
        format("%-10s %3d %8.2f", item[:name], item[:quantity], item[:price])
      end
      <<~TEXT
        #{HEADER}
        #{lines.join("\n")}
        Total: #{total.round(2)}
      TEXT
    end

    def to_json(*args)
      { items:, total: }.to_json(*args)
    end
  end
end

if __FILE__ == $PROGRAM_NAME
  report = Inventory::Report.new
  report.add("apple", quantity: 3, price: 0.5)
        .add("pear", quantity: 10, price: 0.75)
  puts report
  warn "Low: #{report.low_stock.join(", ")}" unless report.low_stock.empty?
end
