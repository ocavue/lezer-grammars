class Strings {
  static function clean(name:String) {
    // Remove the suffix.
    var stem = ~/\.txt$/i.replace(name, "");
    return '$stem (${stem.length}) $$' + "\n";
  }
}
