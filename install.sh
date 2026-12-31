#!/usr/bin/env bash
# Universal Agents Workflow - Thin Installer Bootstrapper (Bash)
# Usage: ./install.sh [TARGET_DIR] [--mode team|local|stealth|hybrid] [-y] [--update]
set -euo pipefail

REPO_URL="https://github.com/ahauy/universal-agents-workflow.git"
SOURCE_DIR=""
[ -n "${BASH_SOURCE[0]:-}" ] && SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" 2>/dev/null && pwd || echo "")"
TMP_DIR=""; CLEANUP_TMP=false; TARGET_DIR=""; MODE=""; NON_INTERACTIVE=false; UPDATE_MODE=false

prompt_read() {
  local val=""
  if [ -c /dev/tty ] && { : < /dev/tty; } 2>/dev/null; then
    read -r -p "$1" val < /dev/tty || true
  else
    read -r -p "$1" val || true
  fi
  printf '%s' "$val"
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target=*) TARGET_DIR="${1#*=}"; shift ;;
    --target) TARGET_DIR="$2"; shift 2 ;;
    --mode=*) MODE="${1#*=}"; shift ;;
    --mode) MODE="$2"; shift 2 ;;
    -y|--yes|--non-interactive) NON_INTERACTIVE=true; shift ;;
    --update|-u) UPDATE_MODE=true; shift ;;
    -h|--help) printf 'Universal Agents Workflow - Installer\nUsage: ./install.sh [TARGET_DIR] [--target <path>] [--mode team|local|stealth|hybrid] [-y|--yes] [--update|-u]\n'; exit 0 ;;
    *) [ -z "$TARGET_DIR" ] && TARGET_DIR="$1"; shift ;;
  esac
done

SPARSE_PATTERNS=(
  '/.agents/' '!/.agents/scripts/test/' '!/.agents/evaluations/'
  '!/.agents/scripts/check-framework.mjs' '!/.agents/scripts/eval-context.mjs'
  '!/.agents/scripts/measure-skill-index.mjs' '!/.agents/scripts/validate-agents.py' '!/.agents/scripts/verify-fast.mjs'
  '/.specify/' '/adr/adr-template.md' '/docs/architecture/' '/.github/copilot-instructions.md'
  '/CONTEXT.md' '/AGENTS.md' '/GEMINI.md' '/CLAUDE.md' '/version.json' '/optional-stack-skills/'
)
clone_framework() {
  if git clone --depth=1 --filter=blob:none --no-checkout "$REPO_URL" "$1" >/dev/null 2>&1 \
    && git -C "$1" sparse-checkout set --no-cone "${SPARSE_PATTERNS[@]}" >/dev/null 2>&1 \
    && git -C "$1" checkout >/dev/null 2>&1; then return 0; fi
  rm -rf "$1" && git clone --depth=1 "$REPO_URL" "$1" >/dev/null 2>&1
}

if [ -z "$SOURCE_DIR" ] || [ ! -d "$SOURCE_DIR/.agents" ]; then
  TMP_DIR="$(mktemp -d 2>/dev/null || mktemp -d -t 'uaw-install')"
  clone_framework "$TMP_DIR"
  SOURCE_DIR="$TMP_DIR"; CLEANUP_TMP=true
  trap '[ "$CLEANUP_TMP" = true ] && [ -d "$TMP_DIR" ] && rm -rf "$TMP_DIR"' EXIT
fi

if [ -z "$TARGET_DIR" ]; then
  if [ "$NON_INTERACTIVE" = true ]; then
    TARGET_DIR="$(pwd)"
  else
    input_dir="$(prompt_read "Target project path [$(pwd)]: ")"
    TARGET_DIR="${input_dir:-$(pwd)}"
  fi
fi

TARGET_DIR="$(cd "$TARGET_DIR" 2>/dev/null && pwd || echo "$TARGET_DIR")"
[ -d "$TARGET_DIR" ] || { echo "Target directory not found: $TARGET_DIR" >&2; exit 1; }
if [ "$CLEANUP_TMP" = false ] && [ "$TARGET_DIR" = "$SOURCE_DIR" ]; then
  echo "Target matches framework source directory; nothing to install."
  exit 0
fi

ENGINE_SRC="$SOURCE_DIR/.agents/scripts/update-engine.py"
if ! command -v python3 >/dev/null 2>&1 || [ ! -f "$ENGINE_SRC" ]; then
  echo "Python 3 and update-engine.py are required for safe installation." >&2
  exit 1
fi

if [ "$UPDATE_MODE" = true ]; then
  ARGS=(--apply --target "$TARGET_DIR")
  [ "$NON_INTERACTIVE" = true ] && ARGS+=(--yes)
  python3 "$ENGINE_SRC" "${ARGS[@]}"
  exit $?
fi

if [ -z "$MODE" ]; then
  if [ "$NON_INTERACTIVE" = true ]; then
    MODE="local"
  else
    echo "Git mode: 1) team  2) local [default]  3) stealth  4) hybrid"
    while [ -z "$MODE" ]; do
      choice="$(prompt_read "Select mode [1/2/3/4] (default 2): ")"
      case "${choice:-2}" in
        1|team) MODE="team" ;;
        2|local) MODE="local" ;;
        3|stealth) MODE="stealth" ;;
        4|hybrid) MODE="hybrid" ;;
        *) echo "Invalid mode; choose 1, 2, 3, or 4." ;;
      esac
    done
  fi
fi

case "$MODE" in
  1|team) MODE="team" ;;
  2|local) MODE="local" ;;
  3|stealth) MODE="stealth" ;;
  4|hybrid) MODE="hybrid" ;;
  *) echo "Invalid mode: $MODE (expected team, local, stealth, hybrid)" >&2; exit 1 ;;
esac

SYNC_ARGS=(--sync --source "$SOURCE_DIR" --target "$TARGET_DIR" --git-mode "$MODE" --detect-packs --installer-paths)
[ "$NON_INTERACTIVE" = true ] && SYNC_ARGS+=(--yes)
python3 "$ENGINE_SRC" "${SYNC_ARGS[@]}"
