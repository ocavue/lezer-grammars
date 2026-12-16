#!/usr/bin/env dart
@TestOn('vm')
library my.library;

import 'dart:io';
import 'dart:math' as math;
import 'package:foo/foo.dart' show Foo, Bar hide Baz;
import 'package:lazy/lazy.dart' deferred as lazy;
import 'src/stub.dart' if (dart.library.io) 'src/io.dart' if (dart.library.js_interop) 'src/web.dart';
export 'src/api.dart' show Api;
part 'src/part.dart';
part of 'main.dart';

@Deprecated('Use other')
@pragma('vm:prefer-inline')
@meta.immutable
void legacy() {}

const version = '1.0.0';
final math.Random random = math.Random();
late int counter;
external int get nativeValue;
int get answer => 42;
set answer(int value) {}

void withParams(int a, [int b = 2, int? c]) {}
void named({required String name, int age = 0, @deprecated bool old = false}) {}
void callbacks(void Function(int) cb, int compare(int a, int b)) {}
