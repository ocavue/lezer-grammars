package org.example

import static java.lang.Math.*
import java.util.concurrent.TimeUnit as TU
import groovy.transform.*

@ToString(includeNames = true)
@EqualsAndHashCode
class Person implements Comparable<Person>, Serializable {
    private static final long serialVersionUID = 1L
    final String name
    Integer age = 0
    Map<String, List<Integer>> scores = [:]
    def nickname

    Person(String name) {
        this.name = name
    }

    static Person of(String name, int age = 18) {
        new Person(name).tap { it.age = age }
    }

    @Override
    int compareTo(Person other) { age <=> other.age }

    public <T extends Number> T convert(Class<T> type, T... values) {
        values[0]
    }

    protected abstract void hook() throws IOException, InterruptedException
}

interface Greeter {
    String greet(String name)
    default String hello() { greet('world') }
}

trait Flying {
    String fly() { "I'm flying!" }
}

record Point(int x, int y) {
    Point {
        assert x >= 0
    }
}

enum Color implements Named {
    RED('r'),
    GREEN('g') {
        String code() { 'G' }
    },
    BLUE('b');

    final String letter

    Color(String letter) { this.letter = letter }

    String code() { letter.toUpperCase() }
}

@interface Marker {
    String value() default 'x'
    int[] numbers() default []
}

class Outer<K, V extends Comparable<V>> extends AbstractMap<K, V> {
    static class Inner {}
    static {
        println 'static init'
    }
    {
        println 'instance init'
    }
}

def untyped = 1
var inferred = 'v'
int a = 1, b = 2
String[] names = ['a', 'b'] as String[]
List<Map<String, ?>> rows = []
def (first, second) = [1, 2]
final def constant = 42
def "a method with spaces"() { true }
void main(String[] args) {}
def spaced(String ... rest) {}
var String typedVar = 1
sealed interface Shape permits Circle {}
non-sealed class Circle implements Shape {}
