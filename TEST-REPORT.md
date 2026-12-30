# v2.3.0 local verification

## Passed

- Node regression suite: all 23 calculator defaults produce finite outputs; visual series have finite, nonnegative values; independent examples include zero rates, negative ROI/CAGR, SIP annual increase, zero-interest EMI, partial SWP withdrawal, PPF/SSA zero-rate contributions, full prepayment, goal overfunding and XIRR duplicate-day netting/invalid dates.
- Chromium browser audit: all 46 direct routes in English and Hindi returned valid default results with exactly one header and footer at widths 320, 390, 768 and 1366 pixels (184 route/viewport checks). No horizontal document overflow or uncaught JS errors were observed.
- Header and footer DOM identity preserved during same-language route switching. Browser back/forward, language switching with drafts, theme persistence, directory search, chart selection, invalid-input blocking, reset, CSV download, saving/restoring a plan, goal save/update, legacy SIP share link, mobile navigation, cached offline route, browser PDF rendering and direct local file navigation passed.
- Desktop, narrow mobile dark mode, and Hindi XIRR screenshots inspected.

## Not validated

- No live Vercel deployment or GitHub operation was performed.
- Chromium-based verification only; independent Safari, Firefox, Android and iOS device tests remain recommended.
- Not an independent financial audit. Current investment or savings-scheme rates are not fetched; all such defaults are illustrative. Model limits are documented in README.md.
- Browser-native installation, system share/clipboard behavior and PDF pagination may vary by browser/device.
