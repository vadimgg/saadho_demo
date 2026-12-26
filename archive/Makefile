# Saadho demos. `make` lists them; `make <name>` opens one in the browser.
#
# The animation studies are plain pages. They are served from saadho-animations by a small local
# server (python3) that starts the first time you open one. `make app` opens the React prototype:
# it reuses a dev server already running on :5180 and starts one only if there is none.
#
#   make satsang Q='?dusk=warm'      add a query string (the pages list their own preview params)
#   make satsang WITH=Safari         open in a particular browser instead of the default
#   make stop                        stop the servers this Makefile started (never anyone else's)

PORT     ?= 5190
APP_PORT ?= 5180
Q        ?=
WITH     ?=
OPEN     ?= open $(if $(WITH),-a "$(WITH)")

ROOT  := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
ANIM  := $(ROOT)saadho-animations
APP   := $(ROOT)saadho-app/prototypes
STATE := $(shell printf '%s' "$${TMPDIR:-/tmp}" | sed 's:/*$$::')/saadho-demos
SITE  := http://127.0.0.1:$(PORT)

DEMOS := background buttons emblems footer header hero-panels logo menu menu-demo \
         satsang satsang-v1 satsang-v2 satsang-v3 satsang-v4 satsang-v5

background_path := background/index.html
background_info := Himalaya background: the descent, ending in the alpenglow (amber evening: Q=?dusk=warm)
buttons_path    := buttons/index.html
buttons_info    := Buttons
emblems_path    := emblems/index.html
emblems_info    := Emblems: the four yogas and the five fires
footer_path     := footer/index.html
footer_info     := Painted footer: one still watercolour the page runs out into
header_path     := header/index.html
header_info     := Header: hovering a link
hero-panels_path := hero-panels/index.html
hero-panels_info := Hero panels: Join on Sunday and Ask Gurudev opening into their forms
logo_path       := logo/index.html
logo_info       := Logo animations
menu_path       := menu/index.html
menu_info       := Mobile menu and bottom bar
menu-demo_path  := menu/demo.html
menu-demo_info  := Mobile menu demo
satsang_path    := satsang/v3.html
satsang_info    := Satsang page, the latest version (v3)
satsang-v1_path := satsang/v1.html
satsang-v1_info := Satsang v1: the page laid over the mountains
satsang-v2_path := satsang/v2.html
satsang-v2_info := Satsang v2: larger photographs, the background as atmosphere
satsang-v3_path := satsang/v3.html
satsang-v3_info := Satsang v3: the app's Satsang page with the background and photographs
satsang-v4_path := satsang/v4.html
satsang-v4_info := Satsang v4: each section its own scene, with photographs and emblems
satsang-v5_path := satsang/v5.html
satsang-v5_info := Satsang v5: v4, ending in the painted footer

.DEFAULT_GOAL := help
.PHONY: help $(DEMOS) site-plan app serve stop

help:
	@echo "Saadho demos: make <name>"
	@echo
	@$(foreach d,$(DEMOS),printf '  %-12s %s\n' '$(d)' "$($(d)_info)";)
	@printf '  %-12s %s\n' site-plan 'The site plan (reference)'
	@printf '  %-12s %s\n' app 'React site prototype (localhost:$(APP_PORT); reuses a running dev server)'
	@echo
	@printf '  %-12s %s\n' stop 'Stop the servers this Makefile started'
	@echo
	@echo "Options: Q='?dusk=warm' adds a query string, WITH=Safari picks the browser, PORT=$(PORT) for the demo server."

# Every demo: make sure the page server is up, then open the page
$(DEMOS): serve
	@url='$(SITE)/$($@_path)$(Q)'; echo "Opening $$url"; $(OPEN) "$$url"

# The site plan: a document in saadho-app/ref, opened straight from disk (no server needed)
site-plan:
	@f='$(ROOT)saadho-app/ref/Saadho Site Plan.html'; echo "Opening $$f"; $(OPEN) "$$f"

# The page server for saadho-animations, started once and left running
serve:
	@mkdir -p "$(STATE)"
	@up() { curl -fs -o /dev/null --max-time 1 "$(SITE)/background/himalaya-bg.js"; }; \
	if ! up; then \
	  echo "Serving saadho-animations at $(SITE) (log: $(STATE)/static.log)"; \
	  nohup python3 -m http.server $(PORT) --bind 127.0.0.1 --directory "$(ANIM)" >"$(STATE)/static.log" 2>&1 & \
	  echo $$! >"$(STATE)/static.pid"; \
	  n=0; until up; do \
	    n=$$((n+1)); if [ $$n -gt 40 ]; then \
	      echo "The demo server did not start (is port $(PORT) taken? try PORT=5191). Log:"; cat "$(STATE)/static.log"; exit 1; \
	    fi; sleep 0.25; \
	  done; \
	fi

# The React prototype: reuse the dev server if one is running, otherwise start Vite in the background
app:
	@mkdir -p "$(STATE)"
	@up() { curl -fs -o /dev/null --max-time 2 "http://localhost:$(APP_PORT)/"; }; \
	if up; then \
	  echo "The prototype is already running on :$(APP_PORT)"; \
	else \
	  command -v node >/dev/null || { echo "node is not on PATH"; exit 1; }; \
	  cd "$(APP)" || exit 1; \
	  [ -d node_modules ] || npm install || exit 1; \
	  echo "Starting the prototype on :$(APP_PORT) (log: $(STATE)/app.log)"; \
	  nohup ./node_modules/.bin/vite --port $(APP_PORT) --strictPort >"$(STATE)/app.log" 2>&1 & \
	  echo $$! >"$(STATE)/app.pid"; \
	  n=0; until up; do \
	    n=$$((n+1)); if [ $$n -gt 60 ]; then \
	      echo "The prototype did not start. Log:"; cat "$(STATE)/app.log"; exit 1; \
	    fi; sleep 0.5; \
	  done; \
	fi; \
	url='http://localhost:$(APP_PORT)/$(Q)'; echo "Opening $$url"; $(OPEN) "$$url"

# Stops only what this Makefile started: each pid it recorded, if that process is still the server
stop:
	@stopped=0; \
	for s in static:http.server:demo app:vite:prototype; do \
	  f="$(STATE)/$${s%%:*}.pid"; [ -f "$$f" ] || continue; \
	  rest=$${s#*:}; match=$${rest%%:*}; name=$${rest#*:}; p=$$(cat "$$f"); \
	  if ps -p "$$p" -o command= 2>/dev/null | grep -q "$$match"; then \
	    kill "$$p" && echo "Stopped the $$name server (pid $$p)" && stopped=1; \
	  fi; \
	  rm -f "$$f"; \
	done; \
	[ $$stopped = 1 ] || echo "Nothing to stop: no server started by this Makefile is running."
