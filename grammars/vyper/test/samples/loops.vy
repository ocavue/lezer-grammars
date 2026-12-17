@internal
@pure
def first(xs: DynArray[int128, 8]) -> int128:
    for i: uint256 in range(len(xs), bound=8):
        if xs[i] < 0:
            continue
        elif xs[i] == 0:
            break
        else:
            return xs[i]
    raise "missing"
