CC = gcc
CFLAGS := -O2 -Wall
LDFLAGS ::= -lm
IMMEDIATE :::= $(CC)
PREFIX ?= /usr/local
CFLAGS += -g
DATE != date +%Y
override DEBUG = 1
export PATH := $(PWD)/bin:$(PATH)
private SECRET = hidden
export override MODE = release

SOURCES = main.c \
          util.c \
          io.c

DIR := /tmp/build   # trailing spaces stay in the value
HASH = a\#b
EMPTY =
$(PROJECT)_VERSION = 1.0
export = still a variable

debug: CFLAGS += -DDEBUG
release: export MODE := release
%.o: private LOCAL = 1
all: b=c
all: J = 3
Y = 1
  indented = 2
