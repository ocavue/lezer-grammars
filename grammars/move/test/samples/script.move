script {
    use 0x42::bits::{count as ones};
    fun main(n: u64) { assert!(ones(n) < 8, 0) }
}
