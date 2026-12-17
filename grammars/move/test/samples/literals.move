module 0x42::labels {
    /* text /* nested */ bytes */
    public fun data(): (address, vector<u8>, vector<u8>) {
        (@0x42, b"tag\n", x"0aff")
    }
}
