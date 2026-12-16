-brand = Firefox
    .gender = masculine
-short = { -brand }
use = { -brand.gender ->
    [masculine] He
   *[other] They
}
call = { -brand(case: "accusative", plural: 2) }
