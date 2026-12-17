import ballerina/io;

function printScores(int[] scores) {
    from int score in scores
        where score > 0
        do {
            io:println(score);
        };
}
