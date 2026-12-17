entitlement Read
entitlement Write
entitlement mapping Permissions {
    include Identity
    Write -> Read
}
access(Read | Write) fun inspect(_ item: auth(mapping Permissions) &{Viewable}): String?
let cap: Capability<&Box<Int>> = lookup<&Box<Int>>()
