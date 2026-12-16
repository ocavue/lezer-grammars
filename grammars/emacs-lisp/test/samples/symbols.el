(setq foo-bar 1
      *global* 2
      <=> 3
      a/b 4
      what? 5
      $var 6
      %%_~^&! 7
      x.y 8
      1+ 9
      -- 10
      +x 11)
(list foo\ bar \(paren\) \1 \, \;not-comment)
(list :keyword :key-with-dash :)
(list #:uninterned ## #$)
(list {braces} c?d)
