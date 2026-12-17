struct Vec
  def +(other : Vec) : Vec
    Vec.new(@x &+ other.x, @y // 2)
  end

  def %(other : Int32) : Int32
    @x % other
  end

  def [](index : Int32) : Int32?
    index == 0 ? @x : nil
  end

  def self.==(other)
    other.class == self
  end

  def span(from start : Int32, end stop = 1)
    stop - start
  end
end

folds = [:+, :[], :==, :"a b"]
half = total / 2 / scale
sign = :- if half < 0
label = %<half> if half
width = half ? if sign; 1; end : 2
