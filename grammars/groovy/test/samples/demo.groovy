#!/usr/bin/env groovy
package com.example.library

import groovy.transform.CompileStatic
import java.time.LocalDate

/**
 * A small book catalog.
 */
@CompileStatic
class Book {
    String title
    int year
    List<String> tags = []

    String describe() {
        "${title} (${year}) tagged ${tags.join(', ')}"
    }
}

enum Shelf { FICTION, SCIENCE, HISTORY }

def books = [
    new Book(title: 'Dune', year: 1965, tags: ['sci-fi']),
    new Book(title: "SPQR", year: 2015),
]

def recent = books.findAll { it.year > 2000 }*.title
def byDecade = books.groupBy { Book b -> b.year.intdiv(10) * 10 }

assert recent == ['SPQR'] : 'only one recent book'

for (book in books) {
    def label = book.tags ?: ['untagged']
    println "$book.title: ${label.size()} tag(s)"
}

def isbn = /\d{3}-\d{10}/
switch (LocalDate.now().year) {
    case 2000..<2100 -> println 'this century'
    default -> println 'another time'
}
