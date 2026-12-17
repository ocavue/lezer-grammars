function run() {
    function () cb = function () {};
    cb();
    function (int) returns int inc = x => x + 1;
    int next = inc(2);
}

type Callback function (int) returns int;

type Handlers record {|
    function () cb;
    function (int) returns int transform;
    int n;
|};

function make() returns function () {
    return function () {};
}

function forward(function (int) returns int cb) returns function (int) returns int {
    return cb;
}

class Registry {
    map<function () returns int> callbacks = {};

    function register(string name, function () returns int cb) {
        self.callbacks[name] = cb;
    }
}
