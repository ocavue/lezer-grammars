missing separator
OK = 1
X = $(unclosed
Y = 2
ifeq (a,b
Z = 3
endif
	orphan recipe before any rule
all: ok
else
W = 4
hello world
OK = 2
endef
OK = 3
X = $(foo # bar)
OK = 4
