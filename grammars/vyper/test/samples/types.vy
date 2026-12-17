flag Role:
    READ
    WRITE

struct Entry:
    key: bytes32
    roles: Role

entries: DynArray[Entry, 32]
LIMIT: constant(uint256) = 2**8 - 1
BITS: constant(uint256) = (1 << 4) | (7 & 3)
