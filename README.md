# Consent Banner Kit — Version 1

A small, framework-free consent UI and script gate for a plain HTML website. This is a demonstration kit, not legal advice or a certification of compliance.

## Install in 3 steps

1. **Copy the file and styles.** Put `src/consent-kit.js` in your website (for example, your `assets` folder), and include the `.ck-*` styles from `demo/styles.css` in your stylesheet so the banner, equal-weight buttons, and fixed Privacy choices control are styled.
2. **Add the script and configuration.** Load the file, create the kit with your purposes and a notice version, then call `mount()` (see example below).
3. **Mark optional scripts.** Change eligible script tags to `type="text/plain"` and add `data-consent="purpose-id"`. Test the page before publishing.

## Quick example

```html
<script src="/assets/consent-kit.js"></script>
<script>
  const consent = ConsentKit.create({
    noticeVersion: "2026-12-01",
    language: "en",
    storageKey: "site-consent-v1",
    purposes: [
      { id: "essential", label: "Essential", description: "Required for core operation.", required: true },
      { id: "analytics", label: "Analytics", description: "Helps understand site usage.", required: false }
    ]
  });
  consent.mount();
</script>
<script type="text/plain" data-consent="analytics" src="/assets/analytics-demo.js"></script>
```

The demo uses a harmless local script that only writes to the browser console. Do not substitute a real analytics or marketing provider for this assignment.

## Configuration

- `noticeVersion` (required string): increment it whenever the notice or purpose meaning changes. Old records are treated as invalid and the panel opens again.
- `purposes` (required array): each entry has a unique `id`, user-facing `label`, plain-language `description`, and boolean `required`.
- `language`: `"en"` or `"hi"`; English is the default. Hindi wording is marked **to be reviewed** and should receive a language review before real use.
- `storageKey`: optional localStorage key. Default is `consent-kit-record`.

Required purposes are always treated as allowed and cannot be switched off. Optional purposes start off when no valid record exists. The banner presents Accept all, Reject all and Choose with equal flex sizing and font weight. The persistent Privacy choices control reopens the panel. A purpose can be withdrawn by unchecking it and saving; the public `withdraw(id)` method also turns one optional purpose off.

## Stored record

The kit stores an object with `purposes`, an ISO timestamp, and `noticeVersion`. It uses localStorage when available. If storage is blocked or the saved record is malformed, the kit fails closed for optional purposes and does not crash. A changed notice version invalidates the old record.

## Script gate behaviour

A script declared as `type="text/plain" data-consent="analytics"` is inert HTML until the kit sees a valid record granting that purpose. The kit then creates a real script element and copies its attributes. The purpose ID must match a configured purpose. Required purposes are considered granted.

## Limits

- A script that has already executed cannot be un-executed. Withdrawal updates the stored choice and prevents future gated loads, but it cannot reverse earlier side effects. Reload the page after withdrawal to give the page a clean state; the demo displays this limitation.
- The kit does not delete cookies, local storage, or server-side records created by third-party code.
- It does not inspect or control scripts inside cross-origin iframes, embedded third-party pages, browser extensions, or server-side processing.
- It does not provide a consent receipt service, server synchronisation, geolocation rules, consent expiry policy, legal analysis, or a guarantee of regulatory compliance.
- This is a minimal example. A production implementation would need security review, broader browser testing, focus management and accessibility review, robust policy for dynamically inserted scripts, and integration-specific withdrawal handling.

## Development and tests

Requires Node.js 18 or later. Run:

```bash
node --test tests/consent.test.js
```

The tests cover default-off behaviour, grant, reject, withdrawal, malformed records, notice-version changes, blocked storage and invalid purpose IDs. The automated tests exercise the consent logic; they are not a substitute for browser, screen-reader, phone or keyboard testing.

## AI and attribution

AI assistance was used to help draft and review the implementation, tests and documentation. The code in this repository is an original assignment implementation. No real personal data, credentials, analytics service or marketing service is included. Review and understand every line before submission.
