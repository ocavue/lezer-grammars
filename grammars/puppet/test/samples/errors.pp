$ports = [80,,443]
include web
notify { 'oops': message => }
notice('ok')
