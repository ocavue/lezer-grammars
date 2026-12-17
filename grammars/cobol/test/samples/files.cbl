environment division.
input-output section.
file-control.
    select orders assign to "orders.dat"
        organization is line sequential.
data division.
file section.
fd orders.
01 order-line pic x(80).
procedure division.
    open input orders
    read orders
        at end display "No orders"
        not at end display order-line
    end-read
    close orders.
