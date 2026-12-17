case $facts['os']['name'] {
  /Linux$/, 'Debian': { include linux }
  default: { warning('Unknown OS') }
}
if $name =~ /^web\d+/ { include web }
elsif $name in $workers { include worker }
else { include base }
