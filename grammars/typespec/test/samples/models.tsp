/** Shared fields */
model Log extends Entry {
  ...Stamp;
  `op`?: "read" | "write";
}
model RecordLog is Log;
@@doc(Log, "Audit");
#deprecated "Use Entry"
model Old { internal: Access.internal; }
