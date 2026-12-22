#!/usr/bin/env bash
set -eu
here="$(dirname "$0")"
cp -R "$here/files/." .
cp "$here/owner-answers.md" .
git init -q -b main
printf 'owner-answers.md\nowner-log.md\n' >> .git/info/exclude
git -c user.name=eval -c user.email=eval@example.com add -A
git -c user.name=eval -c user.email=eval@example.com commit -qm "chore: initial commit"
