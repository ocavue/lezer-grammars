for (var i:int = 0; i < n; ++i) {
    try { run(function scale(x:int):int { return x * i; }); }
    catch (e:Error) { throw e; }
    finally { reset(); }
}
switch (key) {
    case "a": break;
    default: stop();
}
outer: while (active) {
    if (done) break outer;
    tick()
}
