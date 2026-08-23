#!/usr/bin/env bash
# Probe that each *running* component runner can invoke its tool.
# Does not start containers. Does not scan customer targets.
set -u

fail=0
probe() {
  local component="$1"
  local name="$2"
  shift 2
  if ! docker inspect "$name" >/dev/null 2>&1; then
    printf 'SKIP  %-12s %-42s (container not present)\n' "$component" "$name"
    return 0
  fi
  local running
  running="$(docker inspect -f '{{.State.Running}}' "$name" 2>/dev/null || echo false)"
  if [[ "$running" != "true" ]]; then
    printf 'DOWN  %-12s %-42s\n' "$component" "$name"
    fail=1
    return 0
  fi
  if docker exec "$name" "$@" >/dev/null 2>&1; then
    printf 'OK    %-12s %-42s %s\n' "$component" "$name" "$*"
  else
    printf 'FAIL  %-12s %-42s %s\n' "$component" "$name" "$*"
    fail=1
  fi
}

probe_prowler() {
  local name=apzqep-pentest-prowler-runner-1
  if ! docker inspect "$name" >/dev/null 2>&1; then
    printf 'SKIP  %-12s %-42s (container not present)\n' "pen-cloud" "$name"
    return 0
  fi
  if [[ "$(docker inspect -f '{{.State.Running}}' "$name" 2>/dev/null || echo false)" != "true" ]]; then
    printf 'DOWN  %-12s %-42s\n' "pen-cloud" "$name"
    fail=1
    return 0
  fi
  if docker exec "$name" sh -c 'bin=$(find /home/prowler -path "*bin/prowler" -type f 2>/dev/null | head -1); test -n "$bin" && "$bin" -v' >/dev/null 2>&1; then
    printf 'OK    %-12s %-42s %s\n' "pen-cloud" "$name" "prowler -v"
  else
    printf 'FAIL  %-12s %-42s %s\n' "pen-cloud" "$name" "prowler -v"
    fail=1
  fi
}

echo "=== APZQEP quality ==="
probe qep-e2e     apzqep-testing-playwright-runner-1   npx playwright --version
probe qep-e2e     apzqep-testing-cypress-runner-1      cypress version
probe qep-e2e     apzqep-testing-selenium-hub-1        true
probe qep-unit    apzqep-testing-vitest-runner-1       node -v
probe qep-a11y    apzqep-testing-axe-runner-1          node -v
probe qep-a11y    apzqep-testing-pa11y-runner-1        node -v
probe qep-a11y    apzqep-testing-lighthouse-runner-1   lighthouse --version
probe qep-perf    apzqep-testing-k6-runner-1           k6 version
probe qep-perf    apzqep-testing-jmeter-runner-1       jmeter -v
probe qep-api     apzqep-testing-newman-runner-1       newman --version
probe qep-reporting apzqep-testing-allure-runner-1     true
probe qep-codequality apzqep-testing-sonar-runner-1    true

echo "=== APZPEN security ==="
probe pen-sca     apzqep-pentest-trivy-runner-1        trivy version
probe pen-sast    apzqep-pentest-semgrep-runner-1      semgrep --version
probe pen-dast    apzqep-pentest-nuclei-runner-1       nuclei -version
probe pen-dast    apzqep-pentest-zap-runner-1          test -x /zap/zap-baseline.py
probe pen-secrets apzqep-pentest-gitleaks-runner-1     gitleaks version
probe pen-sca     apzqep-pentest-syft-runner-1         /syft version
probe pen-sca     apzqep-pentest-grype-runner-1        /grype version
probe pen-sca     apzqep-pentest-osv-runner-1          /osv-scanner --version
probe pen-iac     apzqep-pentest-checkov-runner-1      checkov -v
probe pen-network apzqep-pentest-nmap-runner-1         nmap --version
probe pen-network apzqep-pentest-testssl-runner-1      testssl.sh --help
probe_prowler
probe pen-k8s     apzqep-pentest-kubebench-runner-1    kube-bench version
probe pen-api     apzqep-pentest-schemathesis-runner-1 st --version
probe pen-mobile  apzqep-pentest-mobsf-runner-1        true
probe kali        apzqep-pentest-kali-runner-1         true

echo "=== APZPEN VA (Greenbone project) ==="
probe pen-va      apzqep-greenbone-gvmd-1              true

echo "=== Shared PDF ==="
TYPST="${APZTOOLS_ROOT:-/home/ubuntu/apztools}/shared/pdf/typst"
if [[ -x "$TYPST" ]]; then
  if "$TYPST" --version >/dev/null 2>&1; then
    printf 'OK    %-12s %-42s %s\n' "shared-pdf" "$TYPST" "--version"
  else
    printf 'FAIL  %-12s %-42s\n' "shared-pdf" "$TYPST"
    fail=1
  fi
else
  printf 'FAIL  %-12s %-42s (missing binary)\n' "shared-pdf" "$TYPST"
  fail=1
fi

exit "$fail"
