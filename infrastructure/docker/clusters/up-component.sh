#!/usr/bin/env bash
# Start one sellable APZ tools component (compose profile).
# Usage: up-component.sh <qep-e2e|qep-unit|qep-a11y|qep-perf|qep-api|qep-reporting|qep-codequality|pen-dast|pen-sast|pen-sca|pen-secrets|pen-network|pen-iac|pen-api|pen-cloud|pen-k8s|pen-mobile|kali>
set -euo pipefail

PROFILE="${1:-}"
if [[ -z "$PROFILE" ]]; then
  echo "usage: $0 <component-profile>" >&2
  exit 2
fi

export APZTOOLS_ROOT="${APZTOOLS_ROOT:-/home/ubuntu/apztools}"
ROOT="$(cd "$(dirname "$0")" && pwd)"

case "$PROFILE" in
  qep-e2e|qep-unit|qep-a11y|qep-perf|qep-api|qep-reporting|qep-codequality|selenium|reporting|sonar)
    FILE="$ROOT/docker-compose.testing-cluster.yml"
    PROJECT=apzqep-testing
    ;;
  pen-dast|pen-sast|pen-sca|pen-secrets|pen-network|pen-iac|pen-api|pen-cloud|pen-k8s|pen-mobile|kali|cloud|k8s|api|mobile)
    FILE="$ROOT/docker-compose.pentest-cluster.yml"
    PROJECT=apzqep-pentest
    ;;
  *)
    echo "unknown component profile: $PROFILE" >&2
    echo "see docs/operations/APZTOOLS-COMPONENT-SLICES.md" >&2
    exit 2
    ;;
esac

# `runners` exists on both files — require an explicit prefix when ambiguous.
if [[ "$PROFILE" == "runners" ]]; then
  echo "profile 'runners' is a bundle alias on both clusters; use qep-* or pen-* component profiles." >&2
  exit 2
fi

docker compose -f "$FILE" -p "$PROJECT" --profile "$PROFILE" up -d
echo "started $PROJECT --profile $PROFILE"
