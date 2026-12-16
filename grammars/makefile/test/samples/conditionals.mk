ifeq ($(CC),gcc)
  FLAGS = -fno-common
else ifeq ($(CC), clang)
  FLAGS = -Weverything
else ifneq "$(OS)" 'Windows_NT'
  FLAGS =
else
  FLAGS = /W4
endif

ifdef DEBUG # trailing comment
  ifndef VERBOSE
    Q = @
  endif
endif

ifeq (,$(filter clean,$(MAKECMDGOALS)))
-include $(DEPS)
endif

ifneq ($(strip $(A)),(b))
all: ; @true
endif
