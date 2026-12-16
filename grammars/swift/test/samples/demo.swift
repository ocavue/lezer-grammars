import SwiftUI

/// A single item in the shopping list.
struct Item: Identifiable, Hashable {
    let id = UUID()
    var name: String
    var quantity: Int = 1
}

@Observable
final class ShoppingList {
    private(set) var items: [Item] = []

    var total: Int { items.reduce(0) { $0 + $1.quantity } }

    func add(_ name: String, quantity: Int = 1) {
        guard !name.isEmpty else { return }
        items.append(Item(name: name, quantity: quantity))
    }
}

struct ContentView: View {
    @State private var list = ShoppingList()
    @State private var draft = ""

    var body: some View {
        NavigationStack {
            List(list.items) { item in
                HStack {
                    Text(item.name)
                    Spacer()
                    Text("\(item.quantity)x")
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Items: \(list.total)")
            .toolbar {
                Button("Add") { [weak list] in list?.add(draft) }
            }
        }
    }
}

#Preview { ContentView() }
