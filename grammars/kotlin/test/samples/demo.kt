@file:JvmName("Inventory")

package com.example.inventory

import kotlinx.coroutines.flow.Flow
import java.time.Instant as Time

/**
 * An item in stock.
 */
data class Item(val id: Long, val name: String, var count: Int = 0) {
    val isEmpty: Boolean
        get() = count == 0
}

sealed interface Event {
    data class Added(val item: Item) : Event
    object Cleared : Event
}

class Inventory(private val limit: Int = 1_000) {
    private val items = mutableMapOf<Long, Item>()

    fun add(item: Item): Boolean {
        if (items.size >= limit) return false
        items[item.id] = item
        return true
    }

    fun describe(event: Event): String = when (event) {
        is Event.Added -> "Added ${event.item.name} x${event.item.count}"
        Event.Cleared -> "Cleared"
    }

    suspend fun lowStock(threshold: Int = 3): List<Item> =
        items.values
            .filter { it.count < threshold }
            .sortedBy(Item::name)
}

fun String.shout(): String = uppercase() + "!"

fun main() {
    val inventory = Inventory()
    inventory.add(Item(1L, "Bolt", count = 0x10))
    println(inventory.describe(Event.Cleared).shout())
}
