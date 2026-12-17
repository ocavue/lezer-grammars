access(all) contract Gallery {
    access(all) event Created(id: UInt64)

    access(all) resource Painting {
        access(all) let title: String

        init(title: String) {
            self.title = title
        }
    }

    access(all) fun mint(title: String): @Painting {
        pre {
            title.length > 0: "Missing title"
        }
        let work <- create Painting(title: title)
        emit Created(id: work.uuid)
        return <-work
    }

    init() {}
}
