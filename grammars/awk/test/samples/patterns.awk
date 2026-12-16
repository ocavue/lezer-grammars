/start/, /end/ { print NR, $0 }
/a\/b/ && $1 !~ /[[:digit:]/]/
NF { print $NF }
