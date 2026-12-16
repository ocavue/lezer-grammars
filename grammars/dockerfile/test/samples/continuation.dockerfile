RUN apt-get update \
  # a comment between lines
  && apt-get install -y \

    curl \
    git \   
  && rm -rf /var/lib/apt/lists/*
EXPOSE 80 \
  443/tcp \
  7000-8000/udp
ENV LONG=abc\
def NEXT=1
