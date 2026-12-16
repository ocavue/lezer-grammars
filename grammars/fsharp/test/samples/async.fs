module Jobs
let fetch job =
    async {
        let! value = job
        return value |> Option.map (fun x -> x + 1)
    }
