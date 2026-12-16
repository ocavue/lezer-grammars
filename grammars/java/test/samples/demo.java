package com.example.shop;

import java.util.List;
import java.util.Optional;

/**
 * A shopping cart.
 */
public final class Cart {
    private static final int MAX_ITEMS = 100;

    private final List<Item> items;

    public Cart(List<Item> items) {
        this.items = List.copyOf(items);
    }

    public record Item(String name, long priceCents, int quantity) {}

    public long totalCents() {
        return items.stream()
            .mapToLong(item -> item.priceCents() * item.quantity())
            .sum();
    }

    public Optional<Item> find(String name) {
        for (Item item : items) {
            if (item.name().equalsIgnoreCase(name)) {
                return Optional.of(item);
            }
        }
        return Optional.empty();
    }

    @Override
    public String toString() {
        return "Cart[" + items.size() + " items, " + totalCents() / 100.0 + "]";
    }

    public static void main(String[] args) {
        var cart = new Cart(List.of(new Item("Tea", 450, 2), new Item("Cake", 300, 1)));
        System.out.println(cart.items.size() > MAX_ITEMS ? "full" : cart);
    }
}
