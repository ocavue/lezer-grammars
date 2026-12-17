public class Batch {
    public var size as int : get, set;
    public this(size as int) {
        this.size = size;
    }
    public twice() as int {
        return this.size * 2;
    }
}
val batch = new Batch(3);
