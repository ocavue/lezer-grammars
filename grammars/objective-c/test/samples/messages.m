@interface View
+ (View *)current;
- (void)show:(id)sender animated:(int)flag;
@end
void present(id sender) {
  SEL action = @selector(show:animated:);
  [[View current] show:sender animated:sender ? 1 : 0];
}

__attribute__((objc_root_class))
@interface Meter
@property int level;
- (void)tick;
@end
@implementation Meter
- (void)tick {}
- (void)adjust:(int)x {
  [self setLevel:x++];
  [self setLevel /* lower */ :x--];
  [self setLevel:++x];
  [self tick /* now */];
  [self tick // later
  ];
  self . level = x;
  self /* meter */ . /* reading */ level += 1;
}
@end
