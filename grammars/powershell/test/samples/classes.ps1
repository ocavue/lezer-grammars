using namespace System.Collections.Generic
using module ./Shapes.psm1

enum Color {
  Red
  Green = 2
  Blue
}

[Flags()]
enum Permission { Read = 1; Write = 2 }

class Shape {
  [string]$Name
  hidden [int]$Id = 0
  static [int]$Count = 0

  Shape([string]$name) {
    $this.Name = $name
    [Shape]::Count++
  }

  [double] Area() {
    return 0
  }

  [string] ToString() {
    return "Shape: $($this.Name)"
  }
}

class Circle : Shape, IComparable {
  [double]$Radius

  Circle([double]$r) : base('circle') {
    $this.Radius = $r
  }

  [double] Area() {
    return [Math]::PI * $this.Radius * $this.Radius
  }
}

$c = [Circle]::new(2)
$list = [List[string]]::new()
$map = [System.Collections.Generic.Dictionary[string, int]]::new()
$c.Area()
[Color]::Green
