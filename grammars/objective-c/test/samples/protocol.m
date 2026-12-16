@class Record;
@protocol Reading
@required
- (Record *)read;
@optional
- (void)reset;
@end

@interface Store <Reading>
@property(readonly, weak) id<Reading> delegate;
@end

@interface Store (Debug)
- (void)dump;
@end
