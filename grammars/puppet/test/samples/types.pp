type Site::Port = Integer[1, 65535]
define site::endpoint(Optional[Site::Port] $port = undef) {
  unless $port == undef { notice($port) }
}
function site::double(Integer $n) >> Integer { $n * 2 }
