include config.mk rules/*.mk
-include $(DEPS)
sinclude local.mk
export
export CC CFLAGS
unexport LD_PRELOAD
vpath %.c src lib
vpath %.h
vpath
load ext.so
-load optional.so(init)
include = not a directive
vpath: ; @echo a target named vpath
