#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'
umask 077
export LC_ALL=C
export LANG=C

REPO_ROOT="${1:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "${REPO_ROOT}"
test -d .git

HOOKS_DIR="$REPO_ROOT/.githooks"
if [ -L "$HOOKS_DIR" ]; then
  echo "install_keystone_hooks: refusing symlink directory at $HOOKS_DIR" >&2
  exit 1
fi
mkdir -p "$HOOKS_DIR"
chmod 0700 "$HOOKS_DIR"

cat > "$HOOKS_DIR/pre-push" << 'HOOK'
#!/usr/bin/env bash
set -euo pipefail
umask 077
export LC_ALL=C
export LANG=C
export PYTHONDONTWRITEBYTECODE=1

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$REPO_ROOT"

# 1) Real-world mirror parity + manifest (read-only check)
python3 "$REPO_ROOT/scripts/sync_real_world_manifest.py" --repo-root "$REPO_ROOT" --check

# 2) Strict checksum verification
( cd "$REPO_ROOT/data-pond/real-world" && LC_ALL=C sha256sum -c --strict REAL_WORLD.sha256 )
( cd "$REPO_ROOT/app/src/main/assets/real_world" && LC_ALL=C sha256sum -c --strict REAL_WORLD.sha256 )
if [ -f "$REPO_ROOT/MANIFEST.sha256" ]; then
  LC_ALL=C sha256sum -c --strict "$REPO_ROOT/MANIFEST.sha256"
fi

# 3) Full repo gate (AST purity, secret scan, tests, manifest regen/verify)
bash "$REPO_ROOT/run_termux_gate.sh" "$REPO_ROOT"
HOOK

cat > "$HOOKS_DIR/pre-commit" << 'HOOK'
#!/usr/bin/env bash
set -euo pipefail
umask 077
export LC_ALL=C
export LANG=C
export PYTHONDONTWRITEBYTECODE=1

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$REPO_ROOT"

# Block staged symlinks in real-world mirrors
if git diff --cached --name-only --diff-filter=ACMR -- data-pond/real-world app/src/main/assets/real_world | grep -q .; then
  python3 "$REPO_ROOT/scripts/sync_real_world_manifest.py" --repo-root "$REPO_ROOT" --check
fi
HOOK

chmod 0700 "$HOOKS_DIR/pre-push" "$HOOKS_DIR/pre-commit"
git config core.hooksPath .githooks

echo "Installed hooks under $HOOKS_DIR; core.hooksPath=$(git config --local --get core.hooksPath)"
