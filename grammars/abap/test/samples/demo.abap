REPORT z_totals.

TYPES: BEGIN OF item,
         label TYPE string,
         amount TYPE i,
       END OF item.
DATA: items TYPE STANDARD TABLE OF item WITH EMPTY KEY,
      total TYPE i.

items = VALUE #( ( label = 'Books' amount = 12 )
                 ( label = 'Pens' amount = 4 ) ).

* Print only positive amounts
LOOP AT items ASSIGNING FIELD-SYMBOL(<item>).
  IF <item>-amount <= 0.
    CONTINUE.
  ENDIF.
  total += <item>-amount.
  WRITE / |{ <item>-label }: { <item>-amount }|.
ENDLOOP.

WRITE / |Total: { total }|.
