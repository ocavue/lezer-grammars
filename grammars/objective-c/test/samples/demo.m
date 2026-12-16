__attribute__((objc_root_class))
@interface Counter
@property(nonatomic) int value;
- (void)add:(int)amount limit:(int)limit;
@end

@implementation Counter
- (void)add:(int)amount limit:(int)limit {
  int next = self.value + amount;
  if (next > limit) {
    next = limit;
  }
  self.value = next;
}
@end

int update(Counter *counter, int step) {
  @synchronized (counter) {
    [counter add:step limit:100];
    return counter.value;
  }
}
