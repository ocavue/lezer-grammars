cat <<EOF
Hello $USER, today is $(date).
Home: ${HOME}
Escaped: \$notvar
EOF
cat <<'EOF'
Literal $USER $(date)
EOF
cat <<"EOF"
Also literal $x
EOF
cat <<\EOF
Still literal $x
EOF
	cat <<-EOF
	indented $x
	EOF
cat <<A <<B
first
A
second
B
cat <<EOF | grep x > out
x marks
EOF
f() {
  cat <<END
inside function
END
}
cat <<EOF
EOF
echo done
