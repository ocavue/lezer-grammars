# syntax=docker/dockerfile:1
# check=skip=all
ARG VERSION=3.20
FROM alpine
FROM alpine:${VERSION} AS base
FROM --platform=$BUILDPLATFORM localhost:5000/team/app:1.2-slim@sha256:0123abcd as build
FROM localhost:5000/team/app
from scratch
