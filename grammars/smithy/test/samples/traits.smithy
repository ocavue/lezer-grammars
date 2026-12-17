namespace example.notes
use example.types#Note

@tags(["public", "api"])
structure Entry { note: Note }
apply Entry$note @required
apply example.notes#Entry$note {
    @smithy.api#documentation("Line\nTwo")
    @deprecated(message: "Use body")
}

@x(a: [{b: [1]}]
    string // A key that matches a shape keyword
        : "value"
    structure: {string: true})
string Label
