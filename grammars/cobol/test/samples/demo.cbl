>>source format free
identification division.
program-id. StockReport.
data division.
working-storage section.
01 inventory.
   05 stock-item occurs 3 times.
      10 item-code pic x(8).
      10 quantity pic 9(4).
01 item-index pic 9.
01 total-stock pic 9(6) value zero.
01 printable-total pic zzz,zz9.

procedure division.
    perform varying item-index from 1 by 1 until item-index > 3
        accept item-code(item-index)
        accept quantity(item-index)
        add quantity(item-index) to total-stock
    end-perform

    *> Only print items that need attention.
    perform varying item-index from 1 by 1 until item-index > 3
        if quantity(item-index) < 10
            display "Reorder " item-code(item-index)
        end-if
    end-perform
    move total-stock to printable-total
    display "Total: " printable-total
    stop run.
end program StockReport.
