# Build and test a Go service.

APP := server
VERSION ?= $(shell git describe --tags --always)
GOFLAGS += -trimpath
SRCS := $(wildcard cmd/*.go internal/**/*.go)

ifeq ($(OS),Windows_NT)
  EXT := .exe
else
  EXT :=
endif

.PHONY: all test clean

all: bin/$(APP)$(EXT)

bin/%$(EXT): $(SRCS) | bin
	@echo "  BUILD $@ ($(VERSION))"
	go build $(GOFLAGS) -ldflags "-X main.version=$(VERSION)" -o $@ ./cmd/$*

bin:
	mkdir -p $@

test:
	go test -race ./...

clean:
	$(RM) -r bin

define HELP
Targets: all, test, clean
endef
export HELP
