public namespace audit = "urn:audit";
use namespace audit;
audit function record(value:*):void { trace(value); }
audit::record(this.audit::count);
CONFIG::debug { audit::record("ready"); }
