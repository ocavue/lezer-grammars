@include "common"
BEGINFILE { skip = @/debug/ }
{ switch ($1) {
    case "ok": print length ($0); break
    default: @handler($2)
} }
BEGIN { fn = "toupper"; print "x" @fn("y") }
