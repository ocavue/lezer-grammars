default: build

@quiet:
    echo "the recipe line is not echoed"

build target='debug' +features='':
    cargo build --profile {{ target }} --features "{{ features }}"

serve port="8080" *args:
    python3 -m http.server {{ port }} {{ args }}

env-param $TOKEN:
    echo "$TOKEN"

deploy env: (build "release") (test "integration" "fast") && notify cleanup
    ./deploy.sh {{ env }}

test kind speed='slow':
    echo {{ kind }} {{ speed }}

notify:
    @-notify-send done
    -@rm -f lock
    -rm -f stale

cleanup:
    rm -rf tmp

blank-lines:
    echo one

    echo two
	
    echo three

tabs:
	echo "tab indented"
	echo "second"

python:
    #!/usr/bin/env python3
    import os
    for name in os.listdir("."):
        print(name)

all: build
