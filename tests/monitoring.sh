#!/bin/bash
# Runs monitoring.sh on this machine with `wall` replaced by a stub that saves
# the message, then checks every report line is there with a sensible value.
# Works on any Linux with procps, util-linux and iproute2 (a CI runner, the VM).
set -u
here=$(cd "$(dirname "$0")" && pwd)
stub=$(mktemp -d)
trap 'rm -rf "$stub"' EXIT
printf '#!/bin/sh\nprintf "%%s\\n" "$*" > "%s/message"\n' "$stub" > "$stub/wall"
chmod +x "$stub/wall"
if ! command -v journalctl >/dev/null; then printf '#!/bin/sh\nexit 0\n' > "$stub/journalctl"; chmod +x "$stub/journalctl"; fi
PATH="$stub:$PATH" bash "$here/../monitoring.sh" 2>"$stub/stderr"
msg=$(cat "$stub/message" 2>/dev/null)
pass=0; fail=0
check() { # label regex
	line=$(printf '%s\n' "$msg" | grep -E "^[[:space:]]*#$1: " | head -1)
	if printf '%s\n' "$line" | grep -Eq "#$1: $2\$"; then pass=$((pass+1)); echo "  ok    #$1"
	else fail=$((fail+1)); echo "  FAIL  #$1: got '${line#*: }'"; fi
}
check "Architecture" "Linux .+"
check "CPU physical" "[0-9]+"
check "vCPU" "[1-9][0-9]*"
check "Memory Usage" "[0-9]+/[0-9]+MB \([0-9]+\.[0-9]{2}%\)"
check "Disk Usage" "[0-9]+/[0-9]+Gb \([0-9]+%\)"
check "CPU load" "[0-9]+\.[0-9]{2}%"
check "Last boot" ".+"
check "LVM use" "(yes|no)"
check "Connexions TCP" "[0-9]+ ESTABLISHED"
check "User log" "[0-9]+"
check "Network" "IP [0-9.]+ ?.*\\(.*\\)"
check "Sudo" "[0-9]+ cmd"
if [ -s "$stub/stderr" ]; then echo "  note  stderr (tools missing on this machine are fine outside the VM):"; sed "s/^/        /" "$stub/stderr" | head -5; fi
echo "$pass/$((pass+fail)) checks passed"
[ "$fail" -eq 0 ]
