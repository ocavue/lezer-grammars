resource interface I {
    fun f() {
        pre { emit Done() }
        post { emit Done() }
    }
}
transaction {
    prepare(user: &Account) {}
    pre { true }
    post { emit Done() }
    execute {}
}
transaction {
    execute {}
    post { true }
}
