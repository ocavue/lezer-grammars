//! Module documentation.
//! Second line.

// A plain comment.
//// Four slashes is a plain comment.

/// Documented constant.
/// With two lines.
const answer = 42; // trailing comment

/// A documented struct.
const S = struct {
    /// A documented field.
    field: u8,
};

test answer {
    // comment in a test
    try expect(answer == 42);
}

test {
    _ = S;
}
