public namespace audit = "urn:audit";
use namespace audit;
audit function record(value:*):void { trace(value); }
audit::record(this.audit::count);
CONFIG::debug { audit::record("ready"); }
var a = x.ns::[key];
var b = x.@ns::[key];
trace(a);
var child = x..*::[keys[i]].name;
var id = x.(@ns::[key] == 1).@id;
