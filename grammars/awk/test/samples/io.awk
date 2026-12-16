BEGIN { while ((getline line < file) > 0) print line >> output }
{ printf "%s\n", $0 | cmd; delete cache[$1] }
