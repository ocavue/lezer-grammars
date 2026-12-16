void check(id error) {
  @try {
    if (error) @throw error;
  } @catch (id exception) {
    @throw;
  } @finally {
    // Finish cleanup.
  }
}
