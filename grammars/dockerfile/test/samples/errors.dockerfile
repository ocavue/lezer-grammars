FROM
USER ok
ENV a=1 b
USER ok
ENV =1
USER ok
FROM alpine AS a b
USER ok
RUN echo "unclosed
USER ok
COPY --from= a b
USER ok
RUN <<EOF
no end
