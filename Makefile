# saadho.org. `make` lists what you can do and the pages there are.
#
#   make dev                  run the site and open it; it updates as you edit
#   make mahashivratri        open one page (naad, satsang, or any page: make open P=programs/panchakshari)
#   make study P=…            the same page with other designs to choose between
#   make html                 write the finished pages into html/ and open them
#   make <page> WITH=Safari   open in a particular browser
#
# Servers run in the background, so the terminal stays free. `make stop` stops them, and only them.

PORT         ?= 5170
PREVIEW_PORT ?= 5175
P            ?=
WITH         ?=
# React as visitors get it, so that what moves is as smooth as on the finished pages; `make dev LIGHT=` is React's own
# development build, which swaps a saved component in its place and says at length what is wrong (astro.config.mjs)
LIGHT        ?= 1
OPEN         := open $(if $(WITH),-a "$(WITH)")

ASTRO := node_modules/.bin/astro
SITE  := http://localhost:$(PORT)
BUILT := http://localhost:$(PREVIEW_PORT)
# Every page there is, by its address: content/pages/programs/panchakshari.mdx is programs/panchakshari
PAGES := $(sort $(patsubst content/pages/%.mdx,%,$(shell find content/pages -name '*.mdx')))

.DEFAULT_GOAL := help
.PHONY: help dev open mahashivratri naad satsang study html check test looks looks-save logs stop archive-app archive-studies tasks talk talks-import talks-stills talks-transcripts

help:
	@echo "Saadho: make <name>"
	@echo
	@printf '  %-16s %s\n' dev 'Run the site and open it. It updates as you edit'
	@printf '  %-16s %s\n' 'dev LIGHT=' 'The same with all that React says of mistakes; slower (make stop first)'
	@printf '  %-16s %s\n' mahashivratri 'Open the Mahashivratri page'
	@printf '  %-16s %s\n' naad 'Open the Panchakshari Naad Sadhana page'
	@printf '  %-16s %s\n' satsang 'Open the Satsang page (a draft)'
	@printf '  %-16s %s\n' tasks 'What was said on the task board (/tasks) and has no answer yet'
	@printf '  %-16s %s\n' study 'Try other designs on a page: make study P=programs/panchakshari'
	@echo
	@printf '  %-16s %s\n' html 'Write the finished pages into html/, list them and open them'
	@printf '  %-16s %s\n' talk 'Add a video: make talk URL="https://youtu.be/…" (a draft, its pictures and transcript)'
	@printf '  %-16s %s\n' talks-import 'Make talk files from the spreadsheet: make talks-import SHEET=path/to.xlsx'
	@printf '  %-16s %s\n' talks-stills 'Make the talks pictures from YouTube frames'
	@printf '  %-16s %s\n' talks-transcripts 'Make the talks transcripts from their captions'
	@printf '  %-16s %s\n' check 'Check everything: the content, the build, and how every page looks'
	@printf '  %-16s %s\n' looks-save 'Remember how every page looks now, for make check to compare with'
	@printf '  %-16s %s\n' logs 'What the running site says, errors included'
	@printf '  %-16s %s\n' stop 'Stop the servers started here'
	@echo
	@printf '  %-16s %s\n' archive-app 'The old React prototype, with its gallery of designs'
	@printf '  %-16s %s\n' archive-studies 'The old animation studies'
	@echo
	@echo "Pages (make open P=<page>):"
	@$(foreach p,$(PAGES),printf '  %-26s %s\n' '$(p)' 'content/pages/$(p).mdx';)

# Installed again whenever the list of packages changes
node_modules/.installed: package.json package-lock.json
	npm install --no-fund --no-audit
	@touch $@

# ---------- The site while you work ----------

.PHONY: server
server: node_modules/.installed
	@LIGHT=$(LIGHT) $(ASTRO) dev --background --port $(PORT) >/dev/null || { $(ASTRO) dev logs; exit 1; }

dev: server
	@echo "Running at $(SITE)   (make stop ends it, make logs shows what it says)"
	@$(OPEN) $(SITE)

open: server
	@$(OPEN) $(SITE)/$(P)

mahashivratri: P := programs/mahashivratri
naad:          P := programs/panchakshari
satsang:       P := satsang
mahashivratri naad satsang: open

study: P := $(or $(P),programs/mahashivratri)
study: server
	@$(OPEN) $(SITE)/study/$(P)

tasks:
	@node src/board/card-file.js

# ---------- The finished pages ----------

html: node_modules/.installed
	@$(ASTRO) build
	@echo
	@echo "The pages, as files and in the browser:"
	@$(foreach p,$(PAGES),printf '  %-40s %s\n' 'html/$(p).html' '$(BUILT)/$(p)';)
	@echo
	@$(ASTRO) preview --background --port $(PREVIEW_PORT) >/dev/null
	@$(OPEN) $(BUILT)/$(firstword $(PAGES))

# ---------- Checks ----------

check: test looks

test: node_modules/.installed
	@node_modules/.bin/vitest run
	@$(ASTRO) build

looks: server
	@node checks/looks/check.mjs --base $(SITE)

looks-save: server
	@node checks/looks/check.mjs --base $(SITE) --save

# ---------- The talks (what they do: scripts/talks/README.md) ----------

SHEET ?= archive/docs/Video posts import.xlsx
ARGS  ?=
URL   ?=

# One new film (more, if URL holds several addresses): content/talks/README.md says what is left for a person
talk: node_modules/.installed
	@test -n "$(URL)" || { echo 'Say which video: make talk URL="https://youtu.be/wcjvAjEM0LU"'; exit 1; }
	@node scripts/talks/add.js $(foreach u,$(URL),"$(u)") $(ARGS)

talks-import: node_modules/.installed
	@node scripts/talks/import.js "$(SHEET)" $(ARGS)

talks-stills: node_modules/.installed
	@node scripts/talks/stills.js $(ARGS)

talks-transcripts: node_modules/.installed
	@node scripts/talks/transcripts.js $(ARGS)

# ---------- Servers ----------

logs:
	@$(ASTRO) dev logs --follow

stop:
	@-$(ASTRO) dev stop
	@-$(ASTRO) preview stop
	@$(MAKE) --no-print-directory -C archive stop

# ---------- What came before ----------

archive-app:
	@$(MAKE) --no-print-directory -C archive app

archive-studies:
	@$(MAKE) --no-print-directory -C archive help
