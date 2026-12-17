flag Role:
    READ
    WRITE

struct Entry:
    key: bytes32
    roles: Role

entries: DynArray[Entry, 32]
LIMIT: constant(uint256) = 2**8 - 1
BITS: constant(uint256) = (1 << 4) | (7 & 3)

slots: uint256[1 << 3]
pairs: uint256[(2 + 3) * 2]
rows: DynArray[
    uint256,
    8
]
