#import <Foundation/Foundation.h>
void logItems(NSArray<NSString *> *names) {
  @autoreleasepool {
    NSDictionary *data = @{@"items": names, @"count": @(names.count)};
    for (NSString *name in data[@"items"]) {
      NSLog(@"%@ %@", name, @[@YES, @42]);
    }
  }
}
