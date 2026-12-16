define HELP
Usage: make [target]
  # not a comment inside define
  $(NAME) uses $$HOME
endef

define compile =
$(1): $(1).c
	$$(CC) -c $$< -o $$@
endef

override define OUTER
define INNER
nested body
endef
	endef is not the end here
endef # done

export define SCRIPT :=
endef

define BLANK

  endef

undefine HELP
override undefine OUTER
