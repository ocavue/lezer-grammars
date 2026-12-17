$version: "2"
metadata "example.key" = {flags: [true false null] count: -1.2e+3}
namespace example.data

// Free text
@documentation("""
    A "quoted" value.
    """)
string Caption
map Labels { key: String, value: Caption }
union Choice { tags: Labels, none: Unit }
