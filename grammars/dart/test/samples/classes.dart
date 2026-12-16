abstract class Animal {
  Animal(this.name, {required this.age});
  Animal.named(String name) : this(name, age: 0);
  factory Animal.create(String kind) = Dog;

  final String name;
  final int age;
  static const int legs = 4;
  late final String id;
  int _count = 0, total = 1;

  String speak();
  int get count => _count;
  set count(int value) => _count = value;

  bool operator ==(Object other) => other is Animal && other.name == name;
  Animal operator +(Animal other) => this;
  int operator [](int index) => index;
  void operator []=(int index, int value) {}
}

class Dog extends Animal with Walker, Barker implements Comparable<Dog> {
  Dog(super.name, {super.age = 1});

  @override
  String speak() => 'Woof';

  @override
  int compareTo(Dog other) => age.compareTo(other.age);
}

base mixin Walker on Animal {
  void walk() {}
}

mixin Barker {}

abstract interface class Flyer {}

mixin class Both {}

class Point {
  const Point(this.x, this.y);
  const Point.origin()
      : x = 0,
        y = 0;
  final int x, y;
}

extension StringExt on String {
  String get shout => toUpperCase();
}

extension<T> on List<T> {
  T? get firstOrNull => isEmpty ? null : first;
}

extension type const Meters(double value) implements double {
  Meters operator +(Meters other) => Meters(value + other.value);
}

enum Color { red, green, blue }

enum Planet with Describe implements Comparable<Planet> {
  mercury(mass: 3.3e23),
  earth(mass: 5.97e24);

  const Planet({required this.mass});
  final double mass;

  @override
  int compareTo(Planet other) => mass.compareTo(other.mass);
}

typedef IntList = List<int>;
typedef Compare<T> = int Function(T a, T b);
typedef void Callback(int value);

class Box<T extends Comparable<T>> {
  Box(this.value);
  T value;
  external void native();
}

class MixApp = Base with Walker;
