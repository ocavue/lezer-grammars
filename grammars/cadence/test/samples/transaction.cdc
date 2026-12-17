import Gallery from 0x01
transaction(title: String) {
    let work: @Gallery.Painting
    prepare(owner: auth(Storage, BorrowValue) &Account) {
        self.work <- Gallery.mint(title: title)
    }
    execute {
        destroy self.work
    }
}
