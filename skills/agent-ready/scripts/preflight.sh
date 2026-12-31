#!/usr/bin/env bash
# Report the tools and optional integrations agent-ready can use. Read-only.
# Always exits 0: every mode has a native method, so nothing here is required.
set -u

say() { printf '%-8s %s\n' "$1" "$2"; }
readable_file() { [ -f "$1" ] && [ -r "$1" ] && [ -s "$1" ]; }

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
		readable_file "$1/$f" || return 1
	done
}

skill_dir="$(CDPATH= cd -P "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
sibling_skills="${skill_dir%/*}"
sibling_root=""
if [ "${sibling_skills##*/}" = "skills" ]; then
	sibling_root="${sibling_skills%/*}"
fi

roots=()
if [ -n "${PSTACK_ROOT:-}" ]; then
	roots=("$PSTACK_ROOT")
elif [ -n "$sibling_root" ] && readable_file "$sibling_root/skills/poteto-mode/SKILL.md"; then
	roots=("$sibling_root")
elif readable_file "$HOME/.agents/skills/poteto-mode/SKILL.md"; then
	roots=("$HOME/.agents")
else
	if [ -n "$sibling_root" ] && [ "$sibling_root" != "$HOME/.agents" ]; then
		roots+=("$sibling_root")
	fi
	roots+=("$HOME/.agents")
	codex="${CODEX_HOME:-$HOME/.codex}"
	for host in "$HOME/.claude" "$HOME/.cursor" "$codex"; do
		while IFS= read -r dir; do
			[ -d "$dir/skills" ] && roots+=("$dir")
		done < <(printf '%s\n' "$host"/plugins/cache/*/pstack/* | sort -Vr)
	done
	roots+=("$codex" "$HOME/.claude" "$HOME/.cursor")
fi

pstack=""
execution=local
for r in "${roots[@]}"; do
	[ -d "$r/skills/poteto-mode" ] || readable_file "$r/skills/blast-radius/SKILL.md" || continue
	[ -n "$pstack" ] || pstack="$r"
	if has_stack "$r"; then
		pstack="$r"
		execution=autopilot-stack
		break
	fi
done

say execution "$execution"
if [ -n "$pstack" ] && readable_file "$pstack/skills/blast-radius/SKILL.md"; then
	say impact blast-radius
else
	say impact native
fi

# Fire ships beside agent-ready or as a standalone skill, independently of pstack.
cleanup=native
for dir in "$sibling_skills" "$HOME/.agents/skills" "${CODEX_HOME:-$HOME/.codex}/skills" \
	"$HOME/.claude/skills" "$HOME/.cursor/skills"; do
	if readable_file "$dir/fire/SKILL.md" && readable_file "$dir/fire/references/dead-code-risk.md"; then
		cleanup="$dir/fire/SKILL.md"
		break
	fi
done
say cleanup "$cleanup"

# A principle can be installed on its own. Report paths without loading the skills.
guide="$skill_dir/references/principles.md"
while IFS= read -r name; do
	source_file=native
	for r in "$pstack" "${roots[@]}"; do
		[ -n "$r" ] || continue
		f="$r/skills/principle-$name/SKILL.md"
		if readable_file "$f"; then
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
	if readable_file "$pstack/$f"; then say ok "$f"; else say native "$f missing, use the native method"; fi
done
exit 0
