build:
	@echo "building $(TARGET)"
	-rm -f $(TARGET)
	+$(MAKE) -C sub

	# a shell comment, still part of the recipe
# a makefile comment between recipe lines
	for f in $(FILES); do \
	  echo $$f; \
	done
	echo "$${HOME}" '$$PATH'

deploy:
ifeq ($(ENV),prod)
	./deploy --prod
else
	./deploy --staging
endif
	@echo done

empty:
	
next: empty
