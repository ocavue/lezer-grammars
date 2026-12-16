ENV NODE_ENV=production PORT=3000
ENV GREETING="hello world" NAME='Alice Smith' PATH=$PATH:/opt/bin
ENV ESCAPED=a\ b EMPTY= EQUALS=a=b
ENV OLD_STYLE the rest of the line = value
LABEL "com.example.vendor"="ACME" version="1.0" \
      description="two \
lines"
LABEL maintainer someone@example.com
ARG NAME
ARG A B=1 C="x y"
