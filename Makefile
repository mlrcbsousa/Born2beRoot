# Notes and scripts for a hardened Debian virtual machine, plus a docs site
# and browser tools.

test:		## run monitoring.sh with a stubbed wall and check every report line; shellcheck
			./tests/monitoring.sh
			shellcheck -S warning monitoring.sh tests/monitoring.sh

web:		## the browser tools (web/dist)
			cd web && npm ci && npm run build

docs:		web  ## docs site in site/ (tools at /demo/)
			cd website && npm ci && npm run build
			rm -rf site && cp -r website/out site

docs-serve:	web  ## live-reload docs at http://localhost:3000
			cd website && npm ci && npm run dev

e2e:		docs  ## Playwright on the built site (SITE_URL=... for the live one)
			cd web && npx playwright test

clean:
			rm -rf site

help:		## list targets
			@grep -E '^[a-z0-9-]+:.*##' Makefile | sed 's/:.*##/\t/' | expand -t 14

.PHONY:		test web docs docs-serve e2e clean help
