namespace Store {
    public interface Named : Object {
        public abstract string label { get; }
    }

    public class Box<T> : Object {
        public T item;
        public Box (owned T item) {
            this.item = (owned) item;
        }
    }
}
