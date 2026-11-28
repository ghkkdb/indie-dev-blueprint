name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  repo-health:
    name: Repo Health & Guardrails
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - name: Run repository health check
        run: node .agents/scripts/check_repo_health.mjs --root . --strict

  test:
    name: Build & Verify ({{STACK}})
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
{{CI_SETUP_BLOCK}}
{{CI_TEST_STEP}}
