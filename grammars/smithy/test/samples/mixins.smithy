$version: "2"
namespace example.cards

resource Card {
    identifiers: {id: String}
}

@mixin
structure Audit {
    updated: Timestamp
}

operation Fetch {
    input := for Card { @required $id }
    output := @sensitive with [Audit] { $updated }
}
structure Record for Card with [Audit] {
    $id
    $updated
    active: Boolean = true
}
