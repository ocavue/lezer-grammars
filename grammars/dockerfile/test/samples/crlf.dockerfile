# escape=`
FROM alpine
RUN a `
  b
RUN <<EOF
text
EOF
ENV a=1
