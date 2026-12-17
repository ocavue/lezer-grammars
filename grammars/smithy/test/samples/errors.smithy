namespace example.errors
structure Broken { label: }
string Label
operation Missing { input := { id: } }
operation Next { input: Label }
