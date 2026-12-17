entitlement Read
entitlement Write
entitlement mapping Permissions {
    include Identity
    Write -> Read
}
access(Read | Write) fun inspect(_ item: auth(mapping Permissions) &{Viewable}): String?
let cap: Capability<&Box<Int>> = lookup<&Box<Int>>()
let x: Int?? = nil
let a = f<Int??>()
let b = x ?? 0
let smaller = b < 2
let fallback = value as? Int ?? 0
