module type S = sig
  type 'a t
  val map : ('a -> 'b) -> 'a t -> 'b t
end
module Make (X : S) = struct
  open X
  let twice f x = map f (map f x)
end
