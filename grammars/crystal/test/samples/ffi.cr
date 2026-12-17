@[Link("c")]
lib Native
  type Handle = Void*
  fun getpid : Int32
end

double = ->(n : Int32) { n * 2 }
puts double.call(Native.getpid)
