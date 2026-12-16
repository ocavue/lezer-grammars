contract Assembly {
    uint256 stored;

    function run(uint256 n) external returns (uint256 result) {
        assembly {
            let x := add(1, 2)
            let y, z
            y, z := f(x)
            if lt(x, n) { x := n }
            switch x
            case 0 { result := 1 }
            case 0x10 { result := "ab" }
            default { result := hex"00" }
            for { let i := 0 } lt(i, n) { i := add(i, 1) } {
                if eq(i, 3) { continue }
                if gt(i, 5) { break }
            }
            function f(a) -> b, c {
                b := a
                c := true
                if iszero(a) { leave }
            }
            sstore(stored.slot, x)
            result := sload(stored.offset)
            mstore(0, address())
            return(0, 32)
        }
        assembly "evmasm" ("memory-safe") {
            revert(0, 0)
        }
    }
}
