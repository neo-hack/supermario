#!/usr/bin/env bash
# Print the repo facts that silently break architecture plans. Read-only.
# Usage: repo-facts.sh [trunk-branch]   (run from the repo root)
# Works without gh; forge facts are then reported as unavailable.
set -u
if ! git rev-parse --git-dir >/dev/null 2>&1; then
	echo "not a git repository: run from the repo root"
	exit 1
fi
trunk="${1:-$(git rev-parse --abbrev-ref HEAD)}"
has_gh=0
command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1 && has_gh=1

echo "== branches"
echo "current: $(git rev-parse --abbrev-ref HEAD) @ $(git rev-parse --short HEAD)"
default="?"
[ "$has_gh" = 1 ] && default=$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name 2>/dev/null || echo "?")
[ "$default" = "?" ] && default=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null | sed 's#^origin/##' || echo "?")
[ -z "$default" ] && default="?"
echo "default: $default   trunk checked: $trunk"
if git rev-parse --verify -q "origin/$trunk" >/dev/null; then
	echo "unpushed commits on $trunk: $(git rev-list --count "origin/$trunk..$trunk")"
else
	echo "origin/$trunk missing locally, push status unknown"
fi
[ "$default" != "?" ] && [ "$default" != "$trunk" ] && echo "note: trunk differs from default branch; compare top-level dirs before planning"
echo "worktrees:"; git worktree list | sed 's/^/  /'
echo "dirty files: $(git status --porcelain | wc -l | tr -d ' ')"

echo "== CI triggers"
found=0
for w in .github/workflows/*.y*ml .gitlab-ci.yml .circleci/config.yml azure-pipelines.yml; do
	[ -f "$w" ] || continue
	found=1
	echo "-- $w"
	grep -nE '^\s*(pull_request|merge_request|push|branches|only|except|rules|paths|types):|^\s*-?\s*\[.*\]' "$w" | head -12 | sed 's/^/  /'
done
[ "$found" = 0 ] && echo "  no CI config found in the usual places"

if [ "$has_gh" = 0 ]; then
	echo "== forge facts"
	echo "  gh unavailable, required checks and CI results unknown"
else
	echo "== merge options (confirm rules on $trunk separately)"
	gh repo view --json mergeCommitAllowed,squashMergeAllowed,rebaseMergeAllowed,deleteBranchOnMerge \
		--jq '"  merge=\(.mergeCommitAllowed) squash=\(.squashMergeAllowed) rebase=\(.rebaseMergeAllowed) delete-head=\(.deleteBranchOnMerge)"' \
		2>/dev/null || echo "  merge options unavailable, check before planning a stack"

	echo "== required checks on $trunk"
	if prot=$(gh api "repos/{owner}/{repo}/branches/$trunk/protection" --jq '.required_status_checks.contexts // "none"' 2>/dev/null); then
		echo "  branch protection checks: $prot (check rulesets separately)"
	else
		echo "  branch protection unavailable, required checks unknown"
	fi

	echo "== latest CI on pushes to $trunk"
	gh run list --branch "$trunk" --limit 4 --json workflowName,conclusion,headSha --jq '.[] | "  \(.headSha[0:7]) \(.workflowName): \(.conclusion)"' 2>/dev/null || echo "  (gh unavailable)"

	echo "== checks on the last PRs into $trunk"
	for n in $(gh pr list --base "$trunk" --state all --limit 4 --json number --jq '.[].number' 2>/dev/null); do
		r=$(gh pr view "$n" --json state,statusCheckRollup --jq '"\(.state) " + ([.statusCheckRollup[] | select(.conclusion != "SKIPPED") | "\(.name)=\(.conclusion // .status)"] | join(" "))' 2>/dev/null)
		echo "  #$n $r"
	done
fi

echo "== lint ignores"
if [ -f node_modules/eslint/package.json ] && command -v node >/dev/null 2>&1; then
	node --input-type=module -e '
		import { ESLint } from "eslint";
		import { readdirSync, statSync } from "node:fs";
		import { join } from "node:path";
		const eslint = new ESLint();
		const dirs = [];
		const walk = (d, depth) => {
			if (depth > 3) return;
			for (const n of readdirSync(d)) {
				if (n.startsWith(".") || n === "node_modules") continue;
				const p = join(d, n);
				if (statSync(p).isDirectory()) { dirs.push(p); walk(p, depth + 1); }
			}
		};
		for (const root of ["src", "app", "lib", "packages", "tests", "e2e"]) {
			try { statSync(root); dirs.push(root); walk(root, 1); } catch {}
		}
		const ignored = [];
		for (const d of dirs) if (await eslint.isPathIgnored(join(d, "__probe__.ts"))) ignored.push(d);
		console.log(ignored.length ? ignored.map(d => "  IGNORED " + d).join("\n") : "  no sampled TypeScript probe ignored");
	' 2>&1 | head -40
else
	echo "  no local eslint: check each linter's ignore config by hand"
fi
exit 0
