/* Local defaults */
$opts = { 'limit' => 0x20, 'ratio' => -1.5e2 }
$ports = [80, 443].map |Integer $p| { $p + 1 }
$message = "Host ${facts['hostname']} costs \$5 for $user"
$text = @("INFO")
  Hello $name
  |- INFO
$size = 128 / 4 / 2
