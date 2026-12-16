#I "lib"
#if INTERACTIVE
#r "System.Xml"
#endif
// Keep the first successful result.
let attempt f =
    try Some (f ())
    with _ -> None
