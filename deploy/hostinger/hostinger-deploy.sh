#!/usr/bin/env sh
set -eu
# Build preparation only. No git pull, deploy, migration, reset, seed or restart.
npm ci
node deploy/hostinger/build.mjs
printf "%s\n" "Build complete. Deployment requires the approved Hostinger staging workflow."
