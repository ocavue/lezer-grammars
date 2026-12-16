all: build test
.PHONY: all build test clean
build: main.o util.o
	$(CC) -o $@ $^

%.o: %.c config.h
	$(CC) -c $< -o $@

$(OBJECTS): %.o: %.c
	$(CC) -c $< -o $@

out/app: main.c | out
	cc -o $@ main.c

out:
	mkdir -p $@

clean::
	rm -f *.o

parser.c parser.h &: parser.y
	bison -d $<

test: build ; ./run-tests
lib$(NAME).a: $(OBJS)
docs/%.html: docs/%.md
install: ; @echo installing # passed to the shell
check: lint # a comment
escaped\:colon: dep
