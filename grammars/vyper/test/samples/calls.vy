interface Book:
    def count() -> uint256: view
    def clear(): nonpayable

@external
def reset(book: Book):
    size: uint256 = staticcall book.count()
    if size:
        extcall book.clear()
