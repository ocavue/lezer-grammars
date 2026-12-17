errordomain LoadError { EMPTY, INVALID }

async string load (string? path) throws LoadError {
    if (path == null)
        throw new LoadError.EMPTY ("Missing path");
    return path;
}

async void show () {
    try {
        var text = yield load ("cache");
        print (text);
    } catch (LoadError e) {
        warning ("%s", e.message);
    }
}
