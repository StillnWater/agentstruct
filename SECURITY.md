# Security Policy

## Reporting a vulnerability

Do not post security vulnerabilities in public issues, discussions, or pull requests.

Once the GitHub repository is published, the repository owner should enable GitHub private vulnerability reporting and contributors should use that private channel. Until that mechanism is confirmed enabled, do not assume a private reporting address exists; contact the repository owner through a private channel already known to you and avoid including exploit details in public places.

No security contact email is published in this document because none has been confirmed for the project.

## What counts as a security issue

Examples include:

- API keys or credentials leaking into traces, logs, API responses, localStorage, generated packages, or commits.
- Path traversal in dataset, trace, evaluation, comparison, import, or download handling.
- Unsafe subprocess execution, argument injection, or environment leakage.
- CORS or local-service exposure that lets unintended websites control the local core.
- Generated packages containing secrets or unsafe defaults.
- Replay/comparison endpoints mutating source evidence.
- Dependency vulnerabilities with a realistic exploit path in Agenstruct.

## Security boundaries to understand

- Agenstruct is local-first. The Python core binds to localhost by default.
- Provider keys must come from environment variables and must never reach the frontend, traces, or generated packages.
- Harness execution uses a separate Python subprocess with fixed argv, an environment allowlist, timeout, and cancellation.
- That subprocess is **not** a hardened OS/container sandbox. Generated code runs with the developer's user, filesystem, and network access. Only run harnesses and components you trust.
- Mock mode is a test mode, not a live model run.
- Replay is read-only and must not call providers or tools.

## Responsible disclosure expectations

- Give maintainers reasonable time to investigate and fix before public disclosure.
- Do not access, modify, or exfiltrate other people's data while testing.
- Do not commit real API keys, private traces, or personal data in a report or proof of concept.
- Redact secrets from logs and screenshots.
