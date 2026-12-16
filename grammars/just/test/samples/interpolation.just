name := "world"

greet:
    echo "hello {{ name }}"
    echo {{name}}{{name}}
    echo '{{{{ not interpolated }}'
    echo {{ if name == "world" { "earth" } else { name } }}
    echo {{ "a" + "b" }} {{ join("a", "b") }}
    echo {{ `whoami` }}
    echo trailing {{ name }} text # shell comment
    # shell comment line
    echo "} } { not an interpolation"
