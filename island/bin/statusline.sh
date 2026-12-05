#!/usr/bin/env bash
# Claude Code status line for NoriLaws. Runs the person's previous status line (if any), then adds
# the OpenMindIsland badge while the mode is on for this session. Pure shell: it runs after every message.
input=$(cat)
STATE="${XDG_STATE_HOME:-$HOME/.local/state}/norilaws/island"

field() { printf '%s' "$input" | tr -d '\n' | sed -n "s/.*\"$1\"[[:space:]]*:[[:space:]]*\"\([^\"]*\)\".*/\1/p"; }
key() { printf '%s' "$1" | sed 's#[^A-Za-z0-9._-]#_#g'; }

prev_out=""
if [ -s "$STATE/previous-statusline" ]; then
  prev_out=$(printf '%s' "$input" | sh -c "$(cat "$STATE/previous-statusline")" 2>/dev/null)
fi

flag=""
sid=$(field session_id)
for f in "$STATE/sessions/$(key "$sid")" "$STATE/dirs/$(key "$(field project_dir)")" "$STATE/dirs/$(key "$(field cwd)")"; do
  [ -n "$sid$f" ] && [ -f "$f" ] && { flag=$f; break; }
done

badge=""
if [ -n "$flag" ]; then
  started=$(sed -n 's/^started=//p' "$flag")
  mins=$(( ( $(date +%s) - ${started:-$(date +%s)} ) / 60 ))
  badge=$(printf '\033[48;5;235m\033[38;5;223m OpenMindIsland \033[0m\033[2m cinematic mode · %s min\033[0m' "$mins")
fi

if [ -n "$prev_out" ] && [ -n "$badge" ]; then
  first=$(printf '%s\n' "$prev_out" | head -n 1)
  printf '%s  %s\n' "$first" "$badge"
  printf '%s\n' "$prev_out" | tail -n +2
elif [ -n "$prev_out" ]; then
  printf '%s\n' "$prev_out"
elif [ -n "$badge" ]; then
  printf '%s\n' "$badge"
fi
