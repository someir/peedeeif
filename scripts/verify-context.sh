#!/usr/bin/env bash
set -uo pipefail
EXPECTED_ROOT="d:/peedeeif/github"
fail=0

root="$(git rev-parse --show-toplevel 2>/dev/null || true)"
root_norm="$(cygpath -m "$root" 2>/dev/null || echo "$root")"
if [ "${root_norm,,}" != "$EXPECTED_ROOT" ]; then
  echo "FAIL: repo root is '$root_norm', expected 'D:/peedeeif/github'"; fail=1
fi

remote="$(git remote get-url origin 2>/dev/null || true)"
case "$remote" in
  https://github.com/someir/peedeeif*|git@github.com:someir/peedeeif*) ;;
  *) echo "FAIL: origin is '$remote', expected someir/peedeeif"; fail=1 ;;
esac

if [ -z "$(git config --local user.email 2>/dev/null || true)" ]; then
  echo "WARN: no local git user.email set for this repo"
fi

if [ -f package.json ]; then
  name="$(node -p "require('./package.json').name" 2>/dev/null || true)"
  if [ "$name" != "peedeeif" ]; then
    echo "FAIL: package.json name is '$name', expected 'peedeeif'"; fail=1
  fi
fi

leaked="$(env | cut -d= -f1 | grep -E '^(NEXT_PUBLIC_|SUPABASE_|GITHUB_|VERCEL_|TOKEN_ENCRYPTION)' || true)"
if [ -n "$leaked" ]; then
  echo "WARN: these variables are set in your environment and override .env.local:"
  echo "$leaked"
fi

if [ "$fail" -eq 0 ]; then echo "OK: context verified for peedeeif"; else exit 1; fi
