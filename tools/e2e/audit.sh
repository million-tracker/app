#!/usr/bin/env bash
# Button audit (tools/button-audit.js) for one language, every tab in its own process, in parallel.
# usage: tools/e2e/audit.sh <uk|ru|en> [coach|dirty]   env TL = time limit per tab in ms (default 420000), DEPTH (default 3)
# Fails (exit 1) when any click gave a JS error; NOCHANGE lines are printed for a human to look at.
set -u
cd "$(dirname "$0")/../.."
LANG_=${1:-uk}; MODE=${2:-own}; SEED=""; [ "$MODE" = coach ] && SEED=tools/seed-coach.js
OUT=tools/e2e/audit-out/$LANG_-$MODE; mkdir -p "$OUT"
# dirty = own mode on top of the broken saved data of tools/e2e/fixtures/dirty-data.json (data check on load, 17.12): the seed writes it as tb_* keys
if [ "$MODE" = dirty ]; then SEED="$OUT/seed-dirty.js"; node -e 'const d=require("./tools/e2e/dirty.js");process.stdout.write("const E="+JSON.stringify(d.entries(false))+";for(const k in E)localStorage.setItem(k,E[k]);")' > "$SEED" || exit 1; fi
# long tabs are split into slices of their top-level buttons (R=a-b), so each part finishes within TL
pids=(); tabs=(train:0-12 train:12-60 hist food:0-10 food:10-60 prog lab)
for t in "${tabs[@]}"; do
  tab=${t%%:*}; r=""; [ "$t" != "$tab" ] && r=${t#*:}
  TAB=$tab R=$r TL=${TL:-420000} node tools/button-audit.js index.html "$LANG_" "$OUT/${t/:/_}.json" "${DEPTH:-3}" $SEED > "$OUT/${t/:/_}.log" 2>&1 &
  pids+=($!)
done
rc=0
for i in "${!pids[@]}"; do wait "${pids[$i]}" || rc=1; done
for t in "${tabs[@]}"; do echo "=== $LANG_ $MODE tab:$t"; grep -vE '^tabs ' "$OUT/${t/:/_}.log"; done
grep -h '^ERR ' "$OUT"/*.log && rc=1
grep -qh '^DONE' "$OUT"/*.log || { echo "audit did not finish"; rc=1; }
[ "$(grep -h '^DONE' "$OUT"/*.log | wc -l)" = "${#tabs[@]}" ] || { echo "a tab did not finish"; rc=1; }
exit $rc
