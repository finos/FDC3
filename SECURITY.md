# Security Policy

## Supported Versions

Use this section to tell people about which versions of your project are currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 1.2     | :white_check_mark: |
| 2.0     | :white_check_mark: |
| < 1.2   | :x:                |

## Reporting a Vulnerability

FDC3 supports responsible disclosure of security vulnerabilities and adheres to the [FINOS Security Vulnerabilities Responsible Disclosure Policy](https://community.finos.org/docs/governance/Software-Projects/cve-responsible-disclosure). If you uncover a vulnerability in this software, please report it privately to the [project maintainers](./MAINTAINERS.md) using one of the following methods. We aim to respond within 3 working days.

- **GitHub Security Reports:** In order for the vulnerability reports to reach maintainers as soon as possible, the preferred way is to use the ["Report a vulnerability"](https://github.com/finos/FDC3/security) button under our "Security and quality" tab. This creates a private communication channel between you and the maintainers.
- **Email:** If you are unable to or have strong reasons not to use the GitHub Security vulnerability reporting feature, please email the maintainers at [fdc3-maintainers@finos.org](mailto:fdc3-maintainers@finos.org) and CC: [security@finos.org](mailto:security@finos.org) with a description of the vulnerability, along with relevant details (Impact, Patches, Workarounds, References and Screenshots).

## Vulnerability Process

1. **Report the vulnerability privately** using one of the methods above. Do not create a public GitHub Issue or make any public reference to the vulnerability.
2. The project team will acknowledge receipt of your report and triage the issue. If a vulnerability is confirmed, the team will work with you to investigate and resolve it. *(Note: Maintainers must review the escalation requirements below during triage).*
3. Once a fix is available, a release will be made and the vulnerability will be publicly disclosed in accordance with the [FINOS policy](https://community.finos.org/docs/governance/Software-Projects/cve-responsible-disclosure).

## FINOS Security Scanning

The FDC3 project is scanned using [GitHub Actions](https://github.com/finos/FDC3/actions) provided by the [FINOS Security Scanning](https://github.com/finos/security-scanning) project. If, as a maintainer, you can't access the results of these, please contact [FINOS Help](mailto:help@finos.org).

## Dependency Vulnerability Scanning

Known vulnerabilities in dependencies are checked by two workflows. Findings are grouped by area because they matter differently:

| Area | Covers | Policy |
| ---- | ------ | ------ |
| Library packages | `packages/*` and `toolbox/fdc3-for-web/fdc3-web-impl` (published to npm) | The nightly run **fails** on unsuppressed high/critical **runtime** vulnerabilities. Medium/low and dev-only findings are reported only. |
| Toolbox | The other `toolbox/*` workspaces and root dev tooling | Reported only |
| Website | `website/` (separate lockfile, not shipped to downstream apps) | Informational |
| GitHub Actions | `.github/workflows` | Reported only. Includes actions with known vulnerabilities (Dependabot does not alert on SHA-pinned actions) and workflow hardening issues. |

- **Nightly scan** (`.github/workflows/cve-scanning.yml`) runs `npm audit` for each area and [zizmor](https://docs.zizmor.sh) on workflows. Runtime vs dev scope is worked out from the lockfile (`scripts/cve`). Each run writes a summary table by area, severity and fix availability to the run page, and keeps **one tracking issue per area** (labelled `cve-scan` and `cve-scan:<area>`) up to date. Issues are closed automatically when the area is clean. It can also be started manually from the Actions tab; outside `main` it only reports what it would do to issues.
- **Pull requests** (`.github/workflows/dependency-review.yml`) are blocked if they add a high/critical vulnerability in a runtime dependency.

### Accepting a risk

If a finding is a false positive or an accepted risk, add an entry to `allow-list.json`:

```json
{
  "ignore": [
    {
      "id": "CVE-2024-12345",
      "ghsa": "GHSA-xxxx-xxxx-xxxx",
      "reason": "Why this does not affect FDC3",
      "expires": "2027-01-31"
    }
  ]
}
```

`id` (a CVE or GHSA ID) and `reason` are required. `ghsa` and `expires` (`YYYY-MM-DD`) are optional; `ghsa` should be added when `id` is a CVE so pull request checks can match it. Entries stop applying after their `expires` date, so accepted risks get reviewed again. Validate the file with `node scripts/cve/allowlist.mjs --check`.

Dependabot [malware alerts](https://docs.github.com/en/code-security/dependabot) are a repository setting rather than a workflow option. Maintainers with admin access should enable them in the repository's code security settings.

### Testing the scanning scripts

The scripts behind these workflows live in `scripts/cve`. Their unit tests are for local sanity checking only and are not run in CI. Run them with `npm run test:cve` whenever you change anything in `scripts/cve`, `allow-list.json` handling, or the `cve-scanning.yml` workflow. They need no network access or tokens. They cannot test the workflows themselves, so after changing a workflow also start it manually from the Actions tab.

## CRA Escalation (For Maintainers)

CRA stewardship: This project is supported under the Linux Foundation CRA stewardship framework. Security vulnerabilities should be reported through the mechanisms described in this file, which we will coordinate with our CRA steward. For actively exploited vulnerabilities and severe incidents that may require CRA escalation, please use the project's emergency security reporting mechanisms as appropriate. Read more at https://www.linuxfoundation.org/security .

**Project maintainers MUST escalate** the issue to the LF steward at [steward@linuxfoundation.org](mailto:steward@linuxfoundation.org) if the project experiences either of the following:

* **Actively exploited vulnerabilities:** a security vulnerability where the project has reliable evidence that a malicious actor has exploited it.
* **Severe incident:** a security compromise of the project’s own IT infrastructure.

Ordinary vulnerabilities with no evidence of exploitation are not CRA escalation events. Escalate those that are actively exploited.
