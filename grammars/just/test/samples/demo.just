#!/usr/bin/env just --justfile

set shell := ["bash", "-uc"]
set dotenv-load

alias b := build

version := `git describe --tags --always`
target := env_var_or_default('TARGET', 'debug')
out_dir := justfile_directory() / "target" / target
flags := if target == "release" { "--release" } else { "" }

export RUST_LOG := "info"

# List the available recipes
default:
    @just --list

# Build the project
[group('dev')]
build *args: fmt
    cargo build {{ flags }} {{ args }}
    @echo "built {{ version }} into {{ out_dir }}"

[private]
fmt:
    cargo fmt --all

test filter='' $RUST_BACKTRACE='1': build
    -cargo test {{ filter }}

[confirm("Publish?")]
publish: (check "strict") && clean
    cargo publish

check level:
    cargo clippy -- -D {{ level }}

clean:
    rm -rf {{ out_dir }}

[script('python3')]
report:
    import sys
    print(sys.version)
