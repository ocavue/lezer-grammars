@interface View
+ (View *)current;
- (void)show:(id)sender animated:(int)flag;
@end
void present(id sender) {
  SEL action = @selector(show:animated:);
  [[View current] show:sender animated:sender ? 1 : 0];
}
