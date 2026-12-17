default xml namespace = "urn:books";
var book:XML = <book id={id}><title>{name}</title><!--end--></book>;
var list:XMLList = <><a/><b/></>;
var found:XMLList = book..ns::item.(@id == id);
if (a < b && b > c) show(found.@*);
var note:XML = <note><![CDATA[a < b]]>Hello {user}</note>;
