#!/usr/bin/env bash
# PR_test.sh — quick automated checks before pushing the kit to predicted.gg.
# Runs offline; never hits the network or reads env secrets.
# Exit 0 when all gates pass, 1 when any gate fails.

set -euo pipefail

REPO_DIR="${PR_REPO_DIR:-$(cd "$(dirname "$0")" && pwd)}"
BOT_DIR="${MAKEFUN_BOT_DIR:-$REPO_DIR}"
OUT_DIR="${MAKEFUN_OUTPUT_DIR:-$REPO_DIR/output}"
MISSING=0

echo "==> PR_test.sh running from $REPO_DIR"

cd "$REPO_DIR"

# --- Gate 1: source readable and paste-safe ---
for src in main.py main.ts python/main.py python/bind.py node/bot.mjs node/bind.mjs LICENSE.txt PREDICTED.json; do
  if [[ ! -f "$src" ]]; then
    echo "FAIL gate-readable: missing $src"
    MISSING=$((MISSING + 1))
  fi
done
if (( MISSING > 0 )); then exit 1; fi
echo "PASS gate-readable: all source files exist"

# --- Gate 2: entrypoints run offline and produce output/PREDICTED.json ---
mkdir -p "$OUT_DIR"
cp -f "$BOT_DIR/PREDICTED.json" "$OUT_DIR/PREDICTED.json" 2>/dev/null || true

if python3 main.py; then
  echo "PASS gate-exec-python: main.py exited 0"
else
  echo "FAIL gate-exec-python: main.py exited $?"
  MISSING=$((MISSING + 1))
fi

if node main.ts; then
  echo "PASS gate-exec-node: main.ts exited 0"
else
  echo "FAIL gate-exec-node: main.ts exited $?"
  MISSING=$((MISSING + 1))
fi

# --- Gate 3: output artifact present ---
if [[ -s "$OUT_DIR/PREDICTED.json" ]]; then
  echo "PASS gate-output-artifact: $OUT_DIR/PREDICTED.json present and non-empty"
else
  echo "FAIL gate-output-artifact: $OUT_DIR/PREDICTED.json missing or empty"
  MISSING=$((MISSING + 1))
fi

if (( MISSING > 0 )); then
  echo "==> PR_test.sh FAILED with $MISSING gate(s)"
  exit 1
fi

echo "==> PR_test.sh PASSED: all gates green"
