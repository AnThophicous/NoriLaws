#!/usr/bin/env bash
# OpenMindIsland switch. Shows "OpenMindIsland" in the Claude Code status line while the mode is on.
# Only Claude Code supports a custom status line text; in other CLIs `on` says so and changes nothing.
#
#   island.sh on            turn the mode on for this Claude Code session
#   island.sh off           turn it off
#   island.sh status        print on or off
#   island.sh install       add the badge to the Claude Code status line (ASK THE PERSON FIRST)
#   island.sh uninstall     restore the previous status line
#   island.sh doctor        explain what is configured
set -u

HERE=$(cd "$(dirname "$0")" && pwd)
STATE="${XDG_STATE_HOME:-$HOME/.local/state}/norilaws/island"
CONF_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
SETTINGS="$CONF_DIR/settings.json"
LINE="$HERE/statusline.sh"

key() { printf '%s' "$1" | sed 's#[^A-Za-z0-9._-]#_#g'; }
session() { printf '%s' "${CLAUDE_CODE_SESSION_ID:-}"; }
installed() { [ -f "$SETTINGS" ] && grep -q 'island/bin/statusline.sh' "$SETTINGS"; }

flags() { # the flag of this session; the directory only when Claude Code gives no session id
  local s; s=$(session)
  if [ -n "$s" ]; then printf '%s\n' "$STATE/sessions/$(key "$s")"; else printf '%s\n' "$STATE/dirs/$(key "$PWD")"; fi
}
allflags() { flags; printf '%s\n' "$STATE/dirs/$(key "$PWD")"; }

# Edit settings.json with jq, python3 or node, in that order. $1 = install|uninstall.
edit_settings() {
  local mode=$1 prev_file="$STATE/previous-statusline" tmp="$SETTINGS.norilaws-tmp"
  if command -v jq >/dev/null 2>&1; then
    if [ "$mode" = install ]; then
      jq --arg cmd "$LINE" '.statusLine = {type: "command", command: $cmd, padding: (.statusLine.padding // 0)}' "$SETTINGS" > "$tmp"
    elif [ -s "$prev_file" ]; then
      jq --arg cmd "$(cat "$prev_file")" '.statusLine = {type: "command", command: $cmd, padding: (.statusLine.padding // 0)}' "$SETTINGS" > "$tmp"
    else
      jq 'del(.statusLine)' "$SETTINGS" > "$tmp"
    fi
  elif command -v python3 >/dev/null 2>&1; then
    python3 -I - "$SETTINGS" "$tmp" "$mode" "$LINE" "$prev_file" <<'PY' || return 1
import json, sys, os
src, dst, mode, line, prev = sys.argv[1:6]
d = json.load(open(src))
pad = (d.get("statusLine") or {}).get("padding", 0)
if mode == "install":
    d["statusLine"] = {"type": "command", "command": line, "padding": pad}
elif os.path.exists(prev) and os.path.getsize(prev):
    d["statusLine"] = {"type": "command", "command": open(prev).read(), "padding": pad}
else:
    d.pop("statusLine", None)
json.dump(d, open(dst, "w"), indent=2); open(dst, "a").write("\n")
PY
  elif command -v node >/dev/null 2>&1; then
    node -e '
const fs=require("fs"),[src,dst,mode,line,prev]=process.argv.slice(1);
const d=JSON.parse(fs.readFileSync(src,"utf8")),pad=(d.statusLine||{}).padding??0;
if(mode==="install")d.statusLine={type:"command",command:line,padding:pad};
else if(fs.existsSync(prev)&&fs.statSync(prev).size)d.statusLine={type:"command",command:fs.readFileSync(prev,"utf8"),padding:pad};
else delete d.statusLine;
fs.writeFileSync(dst,JSON.stringify(d,null,2)+"\n");' "$SETTINGS" "$tmp" "$mode" "$LINE" "$prev_file" || return 1
  else
    echo "Needs jq, python3 or node to edit $SETTINGS. Add this by hand:"
    echo "  \"statusLine\": { \"type\": \"command\", \"command\": \"$LINE\" }"
    return 1
  fi || { rm -f "$tmp"; return 1; }
  [ -s "$tmp" ] && mv "$tmp" "$SETTINGS"
}

case "${1:-help}" in
  on)
    if [ "${CLAUDECODE:-}" != 1 ]; then
      echo "Not inside Claude Code: no custom status line here. Announce it in your reply instead: \"OpenMindIsland on.\""
      exit 0
    fi
    mkdir -p "$STATE/sessions" "$STATE/dirs"
    find "$STATE/sessions" "$STATE/dirs" -type f -mtime +14 -delete 2>/dev/null
    now=$(date +%s)
    for f in $(flags); do printf 'started=%s\nproject=%s\n' "$now" "$PWD" > "$f"; done
    echo "OpenMindIsland on (session ${CLAUDE_CODE_SESSION_ID:-unknown})."
    if ! installed; then
      echo "The status line badge is not installed. Ask the person once, in their language:"
      echo "  \"Want an OpenMindIsland badge in your Claude Code status line? It adds one entry to $SETTINGS; I back it up first and keep your current status line.\""
      echo "If they agree, run: $HERE/island.sh install"
    fi
    ;;
  off)
    for f in $(allflags); do rm -f "$f"; done
    echo "OpenMindIsland off."
    ;;
  status)
    for f in $(flags); do [ -f "$f" ] && { echo on; exit 0; }; done
    echo off
    ;;
  install)
    mkdir -p "$STATE" "$CONF_DIR"
    [ -f "$SETTINGS" ] || echo '{}' > "$SETTINGS"
    if installed; then echo "Already installed in $SETTINGS."; exit 0; fi
    backup="$SETTINGS.bak-norilaws-$(date +%Y%m%d-%H%M%S)"
    cp "$SETTINGS" "$backup"
    # keep the status line the person already had: statusline.sh runs it first
    prev=""
    if command -v jq >/dev/null 2>&1; then prev=$(jq -r '.statusLine.command // empty' "$SETTINGS" 2>/dev/null)
    elif command -v python3 >/dev/null 2>&1; then prev=$(python3 -I -c 'import json,sys; print((json.load(open(sys.argv[1])).get("statusLine") or {}).get("command",""))' "$SETTINGS" 2>/dev/null)
    elif command -v node >/dev/null 2>&1; then prev=$(node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.stdout.write((d.statusLine||{}).command||"")' "$SETTINGS" 2>/dev/null)
    fi
    printf '%s' "$prev" > "$STATE/previous-statusline"
    if edit_settings install; then
      chmod +x "$LINE" "$HERE/island.sh" 2>/dev/null
      echo "Installed. Backup: $backup"
      [ -n "$prev" ] && echo "Your previous status line still runs first: $prev"
      echo "The badge appears after the next message."
    else
      echo "Could not edit $SETTINGS (is it valid JSON?). Nothing changed; backup kept at $backup."
      exit 1
    fi
    ;;
  uninstall)
    if ! installed; then echo "Not installed."; exit 0; fi
    cp "$SETTINGS" "$SETTINGS.bak-norilaws-$(date +%Y%m%d-%H%M%S)"
    edit_settings uninstall && echo "Removed. Previous status line restored." || { echo "Could not edit $SETTINGS."; exit 1; }
    ;;
  doctor)
    echo "Claude Code:   ${CLAUDECODE:-no}  (session ${CLAUDE_CODE_SESSION_ID:-none})"
    echo "Settings:      $SETTINGS ($( [ -f "$SETTINGS" ] && echo exists || echo missing ))"
    echo "Badge:         $(installed && echo installed || echo 'not installed')"
    echo "Previous line: $( [ -s "$STATE/previous-statusline" ] && cat "$STATE/previous-statusline" || echo none)"
    echo "Mode here:     $("$0" status)"
    ;;
  *)
    sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
    ;;
esac
