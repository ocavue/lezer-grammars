;; Sum an array of i32 values in linear memory
(module
  (import "env" "log" (func $log (param i32)))
  (memory (export "memory") 1)
  (global $calls (mut i32) (i32.const 0))
  (data (i32.const 0) "\01\00\00\00\02\00\00\00\03\00\00\00")

  (func $sum (export "sum") (param $ptr i32) (param $len i32) (result i32)
    (local $total i32)
    (local $end i32)
    (local.set $end (i32.add (local.get $ptr) (i32.shl (local.get $len) (i32.const 2))))
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $ptr) (local.get $end)))
        (local.set $total (i32.add (local.get $total) (i32.load (local.get $ptr))))
        (local.set $ptr (i32.add (local.get $ptr) (i32.const 4)))
        (br $next)))
    (global.set $calls (i32.add (global.get $calls) (i32.const 1)))
    (call $log (local.get $total))
    (local.get $total))

  (func $average (export "average") (param $ptr i32) (param $len i32) (result f64)
    (f64.div
      (f64.convert_i32_s (call $sum (local.get $ptr) (local.get $len)))
      (f64.convert_i32_s (local.get $len))))
)
