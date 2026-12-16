RUN <<EOF
apt-get update
# not a Dockerfile comment
FROM is not an instruction here
EOF
RUN <<-"SCRIPT" python3
	print("$NOT_EXPANDED")
	SCRIPT
COPY <<a.txt <<b.txt /files/
first
a.txt
second
b.txt
COPY <<empty /empty
empty
RUN cat << EOF
RUN cat<<EOF
ONBUILD RUN <<'EOF'
echo onbuild
EOF
USER app
