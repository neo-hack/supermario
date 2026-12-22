#!/usr/bin/env bash
# Report the tools and optional integrations agent-ready can use. Read-only.
# Always exits 0: every mode has a native method, so nothing here is required.
set -u

say() { printf '%-8s %s\n' "$1" "$2"; }

for tool in git python3 node rg; do
	if command -v "$tool" >/dev/null 2>&1; then say ok "$tool"; else say note "$tool not found"; fi
done
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
	say ok "gh authenticated (CI and PR facts available)"
else
	say note "gh missing or not authenticated: CI and PR facts come from local files only"
fi

# Keep all playbooks in one installation. Prefer a complete stack to a partial cache.
stack_files=(
	skills/poteto-mode/SKILL.md
	skills/poteto-mode/playbooks/{autopilot-stack,autopilot-full,opening-a-pr,refactoring,shipping,babysit}.md
)
has_stack() {
	local f
	for f in "${stack_files[@]}"; do
		[ -f "$1/$f" ] || return 1
	done
}

pstack=""
execution=local
if [ -n "${PSTACK_ROOT:-}" ]; then
	roots=("$PSTACK_ROOT")
else
	roots=()
	for host in .claude .cursor .codex; do
		while IFS= read -r dir; do
			roots+=("$dir")
		done < <(ls -d "$HOME/$host"/plugins/cache/*/pstack/* 2>/dev/null | sort -Vr)
	done
	roots+=("${CODEX_HOME:-$HOME/.codex}" "$HOME/.agents")
fi
for r in "${roots[@]}"; do
	[ -d "$r/skills/poteto-mode" ] || [ -f "$r/skills/blast-radius/SKILL.md" ] || continue
	[ -n "$pstack" ] || pstack="$r"
	if has_stack "$r"; then
		pstack="$r"
		execution=autopilot-stack
		break
	fi
done

say execution "$execution"
if [ -n "$pstack" ] && [ -f "$pstack/skills/blast-radius/SKILL.md" ]; then
	say impact blast-radius
else
	say impact native
fi

# A principle can be installed on its own. Report paths without loading the skills.
if [ -z "${PSTACK_ROOT:-}" ]; then
	roots+=("$HOME/.claude" "$HOME/.cursor")
fi
guide="$(dirname "${BASH_SOURCE[0]}")/../references/principles.md"
while IFS= read -r name; do
	source_file=native
	for r in "$pstack" "${roots[@]}"; do
		[ -n "$r" ] || continue
		f="$r/skills/principle-$name/SKILL.md"
		if [ -f "$f" ] && [ -r "$f" ] && [ -s "$f" ]; then
			source_file="$f"
			break
		fi
	done
	say principle "$name $source_file"
done < <(sed -nE 's/^\|.*`principle-([a-z][a-z0-9-]*)`.*/\1/p' "$guide")

if [ -z "$pstack" ]; then
	say native "no pstack playbooks found, use the local workflow"
	exit 0
fi
say pstack "$pstack"
for f in "${stack_files[@]}" \
	docs/harness/claude-code.md \
	skills/{how,blast-radius,architect,correct,technical-writing,unslop,interrogate,reflect}/SKILL.md \
	skills/how/references/explorer-prompt.md \
	skills/architect/references/design-red-flags.md \
	skills/poteto-mode/playbooks/{multi-phase-plan,bug-fix}.md \
	skills/poteto-mode/scripts/check-plan.mjs; do
	if [ -f "$pstack/$f" ]; then say ok "$f"; else say native "$f missing, use the native method"; fi
done
exit 0
