.PHONY: format format-python format-ui format-java format-check

format: format-python format-ui format-java

format-python:
	ruff format services scripts
	ruff check --fix services scripts

format-ui:
	cd ai-writing-ui && npm run format

# Install google-java-format and make it available on PATH before running this target.
format-java:
	find services -name '*.java' -print0 | xargs -0 google-java-format --replace

format-check:
	ruff format --check services scripts
	ruff check services scripts
	cd ai-writing-ui && npm run format:check
	find services -name '*.java' -print0 | xargs -0 google-java-format --dry-run --set-exit-if-changed
