int|function () x = 1;
function ()|int y = 2;
map<function ()|int> handlers = {};
map<function ()[]> callbacks = {};
map<isolated function ()> isolatedCallbacks = {};

type Score int;
Score|function () fallback = 0;

type Options record {|
    int|function () first;
    function ()|int second;
|};

class Pair {
    int|function () first = 1;
    function ()|int second = 2;
}

function choose(int|function () a, function ()|int b) returns int|function () {
    int|function () leftValue = a;
    function ()|int rightValue = b;
    map<map<function ()[]>> nested = {};
    map<isolated function ()|int> choices = {};
    return leftValue;
}
