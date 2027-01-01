#!/usr/bin/env bash
# Runs inside a checkout of main. Takes every held article whose day has come (Manila) and that main does not have yet.
set -euo pipefail
held=$(cd "$(dirname "$0")" && pwd)
today=${TODAY:-$(TZ=Asia/Manila date +%F)}
git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
checks() { for f in tools/check-*.mjs; do node "$f" >/tmp/out 2>&1 || { echo "$f"; tail -20 /tmp/out >&2; }; done; }
for try in 1 2 3; do
  git fetch -q origin main; git reset -q --hard origin/main; git clean -fdq
  due=()
  for a in "$held"/articles/*.md; do
    n=$(basename "$a" .md); d=$(sed -n 's/^date: //p' "$a" | head -1)
    if [[ ! "$d" > "$today" && ! -e "src/blog/$n.md" ]]; then due+=("$n"); fi
  done
  if [ ${#due[@]} -eq 0 ]; then echo "nothing due on $today"; exit 0; fi
  checks > /tmp/before
  for n in "${due[@]}"; do cp "$held/articles/$n.md" src/blog/; cp "$held/pictures/$n"-*.webp assets/img/blog/; done
  node tools/build.mjs >/tmp/build || { tail -20 /tmp/build; exit 1; }
  checks > /tmp/after
  if comm -13 <(sort /tmp/before) <(sort /tmp/after) | grep .; then echo "a check fails because of the article"; exit 1; fi
  git add -A; git commit -qm "Blog: ${due[*]}, approved by the owner"
  if [ "${DRY:-}" = 1 ]; then git show --stat --format=%s HEAD | head -30; exit 0; fi
  if git push -q origin HEAD:main; then
    for n in "${due[@]}"; do
      ok=; for i in $(seq 40); do if curl -sf "https://www.cerevik.com/blog/$n" | grep -q "assets/img/blog/$n"; then ok=1; echo "$n is live"; break; fi; sleep 15; done
      [ -n "$ok" ] || { echo "$n is not on the website yet"; exit 1; }
    done
    exit 0
  fi
  sleep 5
done
exit 1
