File { owner => 'root' }
@user { 'reader': ensure => present; 'writer': ensure => absent; }
User <| title == 'reader' |> { groups +> ['staff'] }
File['/etc/app'] -> Service['app']
@@notify { 'ready': }
Notify <<| |>>
