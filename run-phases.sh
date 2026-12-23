#!/usr/bin/env bash
# Runs the Kolom redesign phases, each in a brand new Claude Code session.
# Usage: ./run-phases.sh [first phase] [last phase]     (default: 0 6)
set -uo pipefail

FIRST="${1:-0}"
LAST="${2:-6}"
BRANCH="redesign"
PROMPT_FILE="kolom_redesign_prompt.md"
NAMES=("audit and plan" "fix bugs" "design foundations" "study mode and my cards" "dashboard and auth pages" "landing page and 404" "final check")

stop() { echo; echo "STOPPED: $1"; exit 1; }

# ---------- checks ----------
for tool in claude git npm jq; do command -v "$tool" >/dev/null || stop "$tool is not installed."; done
cd "$(git rev-parse --show-toplevel 2>/dev/null)" || stop "Run this inside the Kolom repo."
[[ "$FIRST" =~ ^[0-6]$ && "$LAST" =~ ^[0-6]$ && "$FIRST" -le "$LAST" ]] || stop "Phases go from 0 to 6."
[ -f "$PROMPT_FILE" ] || stop "$PROMPT_FILE is missing from the repo folder."
git check-ignore -q .env || stop ".env is not in .gitignore, so it could be pushed."

LOGS="$(git rev-parse --absolute-git-dir)/kolom-logs"
mkdir -p "$LOGS"
EXCLUDE="$(git rev-parse --git-path info/exclude)"
mkdir -p "$(dirname "$EXCLUDE")"
for f in "$PROMPT_FILE" run-phases.sh; do grep -qxF "/$f" "$EXCLUDE" 2>/dev/null || echo "/$f" >> "$EXCLUDE"; done

# Work on a separate branch so the live site is not touched.
if [ "$(git branch --show-current)" != "$BRANCH" ]; then
  [ -z "$(git status --porcelain)" ] || stop "You have uncommitted changes. Commit or stash them first."
  git switch "$BRANCH" 2>/dev/null || git switch -c "$BRANCH" || stop "Could not open the $BRANCH branch."
fi

# ---------- helpers ----------
run_claude() { # $1 = prompt, $2 = log file. Every call is a new session with empty context.
  claude -p "$1" \
    --permission-mode auto \
    --permission-prompts none \
    --disallowedTools "Bash(git add *)" "Bash(git commit *)" "Bash(git push *)" "Bash(git checkout *)" "Bash(git switch *)" "Bash(git reset *)" "Bash(git stash *)" \
    --output-format json < /dev/null > "$2"
  local code=$?
  local text
  text="$(jq -r '[.earlier_results[]?, .result // empty] | join("\n")' "$2" 2>/dev/null)"
  echo "$text"
  [ "$code" -eq 0 ] && [ "$(jq -r '.is_error' "$2" 2>/dev/null)" = "false" ] && grep -q '^PHASE_DONE' <<< "$text"
}

checks() { npm run lint && npm test && npm run build; }

RULES="You are running unattended in a script. Nobody can answer questions or say \"continue\".
Do only the phase named above, then end. Never start the next phase.
Do not run git write commands: the script commits and pushes after you.
For signed-in pages, use a temporary local Firebase mock and remove it before you finish.
Stop every dev server or background command you started before you finish.
Update docs/redesign-progress.md with what is done and what the next session must know.
If everything in the phase is finished and verified, make the last line of your answer exactly: PHASE_DONE
If not, explain what is blocking you and do not write that line."

# ---------- the loop ----------
for ((p = FIRST; p <= LAST; p++)); do
  echo; echo "=== Phase $p: ${NAMES[$p]} ($(date +%H:%M)) ==="
  again="Fix the problem, then run: ./run-phases.sh $p $LAST"

  run_claude "Read $PROMPT_FILE and, if they exist, docs/redesign-plan.md and docs/redesign-progress.md. Then do Phase $p. If it was already partly done, continue from where it stopped.

$RULES" "$LOGS/phase-$p.json" || stop "Phase $p did not finish. $again"

  if ! checks > "$LOGS/checks-$p.log" 2>&1; then
    echo "--- Checks failed. Giving Claude one new session to fix them."
    run_claude "Lint, tests or build fail after Phase $p of $PROMPT_FILE. Run npm run lint, npm test and npm run build, and fix the causes. Do not delete or weaken tests.

$RULES" "$LOGS/fix-$p.json" || stop "Claude could not fix the checks. $again"
    checks > "$LOGS/checks-$p.log" 2>&1 || stop "Checks still fail, see $LOGS/checks-$p.log. $again"
  fi

  git add -A || stop "git add failed."
  if git diff --cached --quiet; then
    echo "Nothing to commit."
  else
    git commit -m "Phase $p: ${NAMES[$p]}" || stop "git commit failed."
  fi
  git push -u origin "$BRANCH" || stop "git push failed. Push by hand, then run: ./run-phases.sh $((p + 1)) $LAST"
done

echo; echo "All done: phases $FIRST to $LAST are on the $BRANCH branch."