void f() {
  y.as(z);
  y?.as<int>();
}

class C {
  T as<T>() => this as T;
}
