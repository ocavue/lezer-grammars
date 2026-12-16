MAINTAINER Someone <someone@example.com>
EXPOSE 80/tcp $PORT
USER app:app
WORKDIR /srv/$APP
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=5m --timeout=3s \
  CMD curl -f http://localhost/ || exit 1
HEALTHCHECK CMD ["curl", "-f", "http://localhost/"]
HEALTHCHECK NONE
ONBUILD COPY . /app
onbuild run make
SHELL ["/bin/bash", "-c"]
INCLUDE common.dockerfile
