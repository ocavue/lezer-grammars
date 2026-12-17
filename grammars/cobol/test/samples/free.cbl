>>SOURCE FORMAT IS FREE
*> A copybook supplies the record layout.
copy customer-record.
display function upper-case(customer-name(1:12)) *> Short name
    " customer number " customer-number.
perform print-line 3 times
    stop run.
copy names replacing ==old-name== by ==new-name==.
