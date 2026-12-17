@pure
@external
def scale(x: uint256, up: bool = True) -> (uint256, bool):
    y: uint256 = (
        x * 1_000 if up else x // 2
    )
    return y, not up and y != 0
