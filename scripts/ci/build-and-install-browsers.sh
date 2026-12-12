#!/usr/bin/env bash
set -u

pnpm exec playwright install --with-deps chromium firefox &
browser_pid=$!
build_status=0
pnpm build || build_status=$?
browser_status=0
wait "$browser_pid" || browser_status=$?

[ "$build_status" -eq 0 ] && [ "$browser_status" -eq 0 ]
