import ballerina/io;

function printScores(int[] scores) {
    from int score in scores
        where score > 0
        do {
            io:println(score);
        };
}

function adjusted(int[] xs) returns int[] {
    int[] ys = from int a in xs select let int b = a + 1 in b;
    return ys;
}
