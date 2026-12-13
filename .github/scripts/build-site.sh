#!/usr/bin/env bash
# This file and the Dockerfile must come from the trusted base branch.
# BuildKit receives the public Git commit. No host mounts, secrets or registry
# credentials are supplied to the source build. Only static assets come back.
set -euo pipefail

[[ "$GITHUB_REPOSITORY" == "thoughtbubble-apps/postcards" ]]
[[ "$SOURCE_SHA" =~ ^[0-9a-f]{40}$ ]]
[[ ! -e dist && ! -L dist ]]
scratch="$(mktemp -d "$RUNNER_TEMP/public-site.XXXXXXXX")"
# Never interpret console output from an untrusted build as workflow commands.
if ! docker buildx build --platform linux/amd64 --progress=plain \
    --file - --output "type=local,dest=$scratch/assets" \
    "https://github.com/$GITHUB_REPOSITORY.git#$SOURCE_SHA" \
    <.github/scripts/site.Dockerfile >"$scratch/build.log" 2>&1; then
  echo 'The isolated site build failed. Check the source build for this revision.'
  exit 1
fi

assets="$scratch/assets"
[[ -d "$assets" && ! -L "$assets" ]]
special="$(find "$assets" ! -type f ! -type d -print -quit)"
[[ -z "$special" ]]
[[ -s "$assets/index.html" && -s "$assets/_headers" ]]
[[ ! -e "$assets/build-info.json" ]]
jq -n --arg sha "$SOURCE_SHA" '{service:"postcardpop",sourceSha:$sha}' >"$assets/build-info.json"
mv "$assets" dist
