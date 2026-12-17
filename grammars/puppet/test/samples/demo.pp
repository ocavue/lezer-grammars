# Manage a static web server.
class profile::web (
  String $root = '/srv/www',
  Boolean $enabled = true,
) {
  $state = $enabled ? {
    true    => running,
    default => stopped,
  }

  package { 'nginx':
    ensure => installed,
  }

  file { $root:
    ensure => directory,
    mode   => '0755',
  }

  service { 'nginx':
    ensure  => $state,
    enable  => $enabled,
    require => Package['nginx'],
  }
}

node 'web.example.org' {
  include profile::web
}
