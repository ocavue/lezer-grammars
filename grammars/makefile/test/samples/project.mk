# Build a small C program.

CC ?= cc
CFLAGS ?= -O2 -Wall -Wextra
PREFIX ?= /usr/local
BUILD := build

SRCS := $(wildcard src/*.c)
OBJS := $(patsubst src/%.c,$(BUILD)/%.o,$(SRCS))
DEPS := $(OBJS:.o=.d)

ifeq ($(V),1)
  Q :=
else
  Q := @
endif

.PHONY: all clean install

all: $(BUILD)/app

$(BUILD)/app: $(OBJS)
	@echo "  LINK  $@"
	$(Q)$(CC) $(LDFLAGS) -o $@ $^ $(LDLIBS)

$(BUILD)/%.o: src/%.c | $(BUILD)
	@echo "  CC    $<"
	$(Q)$(CC) $(CFLAGS) -MMD -c $< -o $@

$(BUILD):
	mkdir -p $@

install: all
	install -d $(DESTDIR)$(PREFIX)/bin
	install -m 755 $(BUILD)/app $(DESTDIR)$(PREFIX)/bin/

clean:
	rm -rf $(BUILD)

-include $(DEPS)
