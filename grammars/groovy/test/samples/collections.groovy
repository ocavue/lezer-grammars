def emptyList = []
def emptyMap = [:]
def numbers = [1, 2, 3,]
def nested = [[1, 2], [3, 4]]
def map = [name: 'Ada', 'age': 36, (key): value, 1: 'one']
def range = 1..10
def exclusive = 1..<10
def letters = 'a'..'z'
def reversed = 10..1
def stepped = (0..20).step(5)
def slice = list[1..3]
def last = list[-1]
def multi = matrix[1][2]
def lookup = map['name']
def property = map.name
map.age = 37
map['city'] = 'London'
list << 4 << 5
def set = [1, 2, 2] as Set
def sorted = [b: 2, a: 1].sort { it.key }
def sum = numbers.sum()
def arrayOfInts = new int[3]
def matrixArray = new String[2][3]
def initialized = new int[] {1, 2, 3}
def generic = new HashMap<String, List<Integer>>()
def diamond = new ArrayList<>()
def anonymous = new Runnable() {
    void run() { println 'run' }
}
def object = new Person(name: 'Bob', age: 3)
