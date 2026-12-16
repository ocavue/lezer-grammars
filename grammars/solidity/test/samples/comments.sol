// SPDX-License-Identifier: MIT

// A line comment
//// Not a doc comment

/* A block
   comment */

/**
 * @title Counter
 * @author Someone
 * @notice Counts things
 * @dev Uses a single slot
 */
contract Counter {
    /// @notice The current count
    uint256 public count; // trailing comment

    /// @param by The amount to add
    /// @return The new count
    function add(uint256 by) external returns (uint256) {
        /* inline */ count += by;
        return count;
    }

    /**/
    /***/
}
