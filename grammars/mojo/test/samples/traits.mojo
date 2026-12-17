trait Sized:
    def size(self) -> Int:
        ...

struct Empty(Sized):
    def size(self) -> Int:
        return 0
