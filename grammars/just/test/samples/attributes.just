[private]
helper:
    echo helper

[no-cd]
[linux]
[macos, windows]
platform:
    echo {{ os() }}

[group('ci')]
[doc('Run the linter')]
lint:
    cargo clippy

[group: 'ci']
format:
    cargo fmt

[confirm]
wipe:
    rm -rf tmp

[confirm('Really delete?')]
delete:
    rm -rf dist

[script('node', '--no-warnings')]
script:
    console.log("hi")

[positional-arguments]
[no-exit-message]
[parallel]
args *a:
    echo "$@"

[private]
internal := "x"

[arg('TARGET', pattern="(dev|release)")]
[arg("level", long="level", help='Log level',)]
build TARGET level="info":
    echo {{ TARGET }} {{ level }}
