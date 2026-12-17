import haxe.ds.StringMap;

/** Tracks names by key. */
@:keep
class Metadata {
  public var names(default, null) = new StringMap<String>();
  #if debug
  public function keys() return names.keys();
  #end
}
