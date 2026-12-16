puts "hello"
puts("hello", name)
user.save
user&.profile&.name
User.find(1).update(name: "x", **opts)
Foo::Bar.call(*args, &block)
items.each { |item| puts item }
items.each_with_index do |item, index|
  puts index
end
items.map(&:to_s).select { _1.size > 2 }
render json: { ok: true }, status: 200
add 1, 2
add(1, 2) { |sum| sum * 2 }
obj.method :name, key: value
lambda { |x, y = 1, *rest, k:, **opts, &blk| x }
square = ->(x) { x * x }
noop = -> {}
square.(3)
square[4]
defined?(foo)
super
super(1, 2)
def each = yield value
foo bar, baz
