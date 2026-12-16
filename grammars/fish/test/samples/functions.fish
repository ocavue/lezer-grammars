function greet --argument-names name --description 'Say hello'
    echo "Hello, $name"
end

function ll --wraps ls
    ls -l $argv
end

function __on_pwd --on-variable PWD
    echo moved to $PWD
end

function fail
    return 1
end

function loop
    for i in 1 2 3
        test $i -eq 2; and continue
        echo $i
    end
end

function $name; end

funcsave greet
