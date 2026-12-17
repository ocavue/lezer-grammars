model Box<T extends {} = {}> { item: T; }
alias Result = Box<Box<{ code: int32 }>>;
alias Label<T extends string> = "tag: ${T}";
alias Named = Box<T = Log>;
