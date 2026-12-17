$first = @(END TEXT)
END
END TEXT EXTRA
END TEXT
$second = @("END")
  Hello $name
  | - END
$third = @(END TEXT/L)
  done
  |- END TEXT
notice($third)
