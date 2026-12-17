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

void weak_list (List<weak Object> items) {}
void gen (List<unowned string> items) {}
void nested (HashTable<string, List<weak Object>> groups) {}
