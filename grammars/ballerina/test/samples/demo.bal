import ballerina/http;

type Book record {|
    readonly int id;
    string title;
    boolean available;
|};

final Book[] books = [
    {id: 1, title: "Dune", available: true},
    {id: 2, title: "Emma", available: false}
];

service /library on new http:Listener(8080) {
    resource function get books() returns string[] {
        return from Book book in books
            where book.available
            order by book.title
            select book.title;
    }

    resource function get books/[int id]() returns Book|http:NotFound {
        foreach Book book in books {
            if book.id == id {
                return book;
            }
        }
        return http:NOT_FOUND;
    }
}
