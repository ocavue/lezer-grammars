@include "common"
BEGINFILE { skip = @/debug/ }
{ switch ($1) {
    case "ok": print length ($0); break
    default: @handler($2)
} }
BEGIN { fn = "toupper"; print "x" @fn("y") }
{ for (j in a[i]) print a[i][j] }
{ if (j in a[i]) print j }
{ if (k in a[i][j] == 1) print k }
