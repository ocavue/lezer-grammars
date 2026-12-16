/* A pointer declarator and a product share the same tokens. */
typedef int Item;
int mix(int a, int b, Item *items) {
  Item *first = &items[0];
  int product = a * b;
  return (Item)(product ^ first[b]);
}
