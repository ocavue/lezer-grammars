package {
    import flash.utils.*;
    public interface Reader {
        function read(...args):*;
    }
    internal final class Grid implements Reader {
        private var rows:Vector.<Vector.<int>>;
        public function read(...args):* {
            return new <int>[1, 2];
        }
    }
}
var values:Vector.<int>=new <int>[4, 8];
var half:int = values[0] >> 1;
