# syntax=docker/dockerfile:1

ARG GO_VERSION=1.25

# Build a static binary
FROM golang:${GO_VERSION}-alpine AS build
WORKDIR /src
ENV CGO_ENABLED=0 GOOS=linux
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \
    go mod download
COPY . .
RUN go build -ldflags="-s -w" -o /out/server ./cmd/server

# Run it on a tiny image
FROM gcr.io/distroless/static:nonroot
LABEL org.opencontainers.image.title="server" \
      org.opencontainers.image.licenses="MIT"
COPY --from=build --chown=nonroot /out/server /server
COPY <<EOT /etc/server/config.toml
port = 8080
EOT
USER nonroot:nonroot
EXPOSE 8080
HEALTHCHECK --interval=30s CMD ["/server", "health"]
ENTRYPOINT ["/server"]
