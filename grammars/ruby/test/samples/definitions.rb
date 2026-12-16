module Shop
  class Item < Base
    include Comparable
    attr_reader :name, :price

    def initialize(name, price = 0, *tags, discount: nil, **opts, &block)
      @name = name
      @@count += 1
    end

    def self.create(...) = new(...)

    def <=>(other)
      price <=> other.price
    end

    def name=(value)
      @name = value
    end

    def valid? = !name.nil?

    def [](key) = @data[key]

    def +@
      self
    end

    class << self
      def build; end
    end

    private

    def secret
      raise NotImplementedError
    rescue StandardError => e
      warn e
    else
      nil
    ensure
      cleanup
    end
  end
end

class Shop::Admin < ::Shop::Item; end
alias_method :old, :new
alias new_name old_name
undef :old
