#!/usr/bin/env bash
set -euo pipefail
version=$(jq -er .version module.json)
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
url="https://github.com/Dynalt-lab/foundry-board-game/releases"
test "$(jq -r .id module.json)" = kob-board-game
test "$(jq -r .manifest module.json)" = "$url/latest/download/module.json"
test "$(jq -r .download module.json)" = "$url/download/v$version/kob-board-game.zip"
for script in *.mjs; do node --check "$script"; done
node test.mjs
mkdir -p dist
cp module.json dist/
rm -f dist/kob-board-game.zip
files=(module.json README.txt README.md)
for f in *.mjs; do if [[ "$f" != test.mjs ]]; then files+=("$f"); fi; done
zip -q dist/kob-board-game.zip "${files[@]}"
unzip -t dist/kob-board-game.zip
unzip -p dist/kob-board-game.zip module.json | cmp - module.json
for f in $(jq -r '.esmodules[]' module.json); do unzip -p dist/kob-board-game.zip "$f" | cmp - "$f"; done
