fun rotate() {
    left <-> right
    let old <- slots[key] <- replacement
    empty <-! old
    if let ref = &value as &Item? {
        log(ref?.name ?? "unknown")
    }
}
