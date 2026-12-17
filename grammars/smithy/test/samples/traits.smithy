namespace example.notes
use example.types#Note

@tags(["public", "api"])
structure Entry { note: Note }
apply Entry$note @required
apply example.notes#Entry$note {
    @smithy.api#documentation("Line\nTwo")
    @deprecated(message: "Use body")
}
