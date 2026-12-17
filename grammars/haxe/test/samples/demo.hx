package;

using StringTools;

class Inventory {
  final counts = new Map<String, Int>();

  public function new() {}

  public function add(label:String) {
    final key = label.trim().toLowerCase();
    if (key.length == 0) return;
    counts[key] = (counts[key] ?? 0) + 1;
  }

  public function print() {
    for (key => count in counts) {
      trace('$key: $count');
    }
  }

  static function main() {
    final stock = new Inventory();
    for (item in ["Tea", " tea ", "Milk"]) stock.add(item);
    stock.print();
  }
}
