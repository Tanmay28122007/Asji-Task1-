# Manual test checklist

**Status: COMPLETED (user-reported) — fill in the device/browser details below before submission.**

| # | Check | Result | Notes |
|---|---|---|---|
| 1 | On a clean browser profile, the panel appears and optional purposes are off. | PASS | User-reported. |
| 2 | Accept all grants each optional purpose. | PASS | User-reported; screenshot also confirms analytics script injected (`data-consent-kit-injected="true"`) and status text updated. |
| 3 | Reject all leaves optional purposes off. | PASS | User-reported. |
| 4 | Choose allows selecting optional purposes and saving. | PASS | User-reported. |
| 5 | Privacy choices remains visible after the panel closes. | PASS | Verified in Chrome responsive view (400×714): panel is `hidden` and fixed `Privacy choices` button remains visible bottom-right. |
| 6 | Reopening the panel shows the saved choices. | PASS | User-reported. |
| 7 | Withdrawing analytics and reloading prevents the dummy script from running. | PASS | User-reported. |
| 8 | Changing the notice version causes the panel to ask again. | PASS | User-reported. |
| 9 | English/Hindi switching updates the panel and privacy link. | PASS | User-reported. |
| 10 | Keyboard-only: Tab, Shift+Tab, Space and Enter can reach and operate controls; focus indicator is visible. | PASS | User-reported. |

Phone used: ____________________  Browser/version: ____________________

Keyboard/browser used: ____________________  Date tested: 2026-12-30
