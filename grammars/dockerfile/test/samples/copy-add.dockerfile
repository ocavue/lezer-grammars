COPY . .
COPY --from=build --chown=app:app /src/app /usr/local/bin/
COPY ["file with space.txt", "/data/"]
ADD --checksum=sha256:24454f https://example.com/a.tar.gz /
ADD $SRC/*.txt "/dest/$NAME"
VOLUME /data /logs
VOLUME ["/data"]
