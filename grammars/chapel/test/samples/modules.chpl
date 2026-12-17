public module Palette {
  private use IO only stdout;
  import Math as M;
  enum Color { red, green, blue }
  proc show(c: Color) throws {
    select c {
      when Color.red do stdout.writeln("red");
      otherwise do stdout.writeln("other");
    }
  }
}
