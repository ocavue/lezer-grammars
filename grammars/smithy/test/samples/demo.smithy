$version: "2"
namespace example.library

/// Search the public catalogue.
service Library {
    version: "2026-01-01"
    operations: [Search]
}

@readonly
@http(method: "GET", uri: "/books")
operation Search {
    input := {
        @required
        @httpQuery("title")
        title: String
    }
    output := {
        books: Books
    }
}

list Books {
    member: Book
}

structure Book {
    @required
    title: String
    author: String
}
