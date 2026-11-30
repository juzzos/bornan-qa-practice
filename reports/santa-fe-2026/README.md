# Santa Fe 2026 App: QA Bug Report

Test cycle: 29–30 November 2026. The Santa Fe 2026 app and its results website were tested on 30 November 2026.

## Summary

The Santa Fe 2026 Android app (v0.14.37) is stable and displays accurate competition results, but contains 11 usability and accessibility bugs (6 Medium, 5 Low, 0 Critical/High). Because the Android app is a Capacitor wrapper around Bornan's results web app ([results.santafe2026.org](https://results.santafe2026.org/#/medals/standings)), web-layer defects also appear inside the app.

Recommended immediate fixes (P2): SF-01 (broken Android system Back navigation), SF-02 (text clipping at 200% font scale), SF-09 (athlete search misses names with accents) and SF-10 ("My time" lists late events under the wrong day).

Of the 20 domain test cases, 6 passed, 4 failed and 10 are blocked, mostly because the Games ended on 26 September 2026 and need a live event, broadcast or venue to test.

| ID | Bug | Where | Severity | Priority |
| --- | --- | --- | --- | --- |
| [SF-01](#sf-01) | Back gesture never exits the app from the home screen | Android App | Medium | P2 |
| [SF-02](#sf-02) | Layout breaks at 200% system text size | Android App | Medium | P2 |
| [SF-03](#sf-03) | Menu text contrast 3.99:1, below the 4.5:1 minimum | Android App | Low | P3 |
| [SF-05](#sf-05) | Pinch-zoom is disabled on the results site | Web | Medium | P2 |
| [SF-06](#sf-06) | "Sort by total" control lacks an accessible label and keyboard support | Web (same code in app) | Low | P3 |
| [SF-07](#sf-07) | Medal table lacks semantic table markup for screen readers | Web (same code in app) | Medium | P2 |
| [SF-08](#sf-08) | Floating Back button overlaps content and lacks an accessible name | Both (Web & App) | Low | P3 |
| [SF-09](#sf-09) | Athlete search misses names with accents ("Cesar" doesn't find "César") | Android App (same code on web) | Medium | P2 |
| [SF-10](#sf-10) | With "My time", the daily schedule lists late events under the venue's date | Android App (same code on web) | Medium | P2 |
| [SF-11](#sf-11) | A misspelled athlete name returns no results or suggestions | Android App (same code on web) | Low | P3 |
| [SF-12](#sf-12) | Some labels stay in English after switching to Español | Android App (same code on web) | Low | P3 |

SF-04 (offline loading error) was withdrawn: the offline behaviour works as intended.

## Test environment

All reported bugs reproduced on every try unless noted otherwise. Emulator timings, such as the 3.5 s cold start, may differ on a real phone.

| | Android app | Web results site |
| --- | --- | --- |
| Device | Android Emulator 37.3.10, Pixel 10 hardware profile (model sdk_gphone64_x86_64), 1080 x 2424 px at 420 dpi, 4 GB RAM | Desktop PC, plus a 375 x 812 px phone-sized viewport |
| OS | Android 16 (API 36), Google Play system image, build BE2A.250530.026.D1, security patch 2025-07-05 | Windows 11 Home 10.0.26200 |
| Browser / WebView | Android System WebView 133.0.6943.137 | Chromium 156.0.8078.100 |
| Build / URL | Santa Fe 2026 v0.14.37 (versionCode 1437), package `net.bornan.wrs.jsud2026`, installed from Google Play; web bundle v0.14.81 (shown in the app footer) | [results.santafe2026.org](https://results.santafe2026.org/#/medals/standings) and [santafe2026.ar](https://santafe2026.ar) |
| Language | English (device language); Español for TC-RES-10 | English |
| Time zone | Asia/Riyadh (UTC+3); Asia/Tokyo (UTC+9) for TC-RES-03 | Asia/Riyadh |
| Network | Emulator Wi-Fi; airplane mode for offline tests | Normal internet connection |
| Test date | 30 November 2026 | 30 November 2026 |

The emulator ran on Windows 11 Home 10.0.26200, AMD Ryzen 5 7600X, 32 GB RAM.

## Test case results

Cases come from the "Domain Test Cases" tab of the project's Google Sheet, and Priority is each case's priority there.

| ID | Test case | Priority | Result | Bugs / reason |
| --- | --- | --- | --- | --- |
| TC-RES-01 | Install and first launch | High | Pass | Opened on Schedule in 3.5 s; no permission prompts |
| TC-RES-02 | Browse the event schedule | High | Pass | Sessions in time order with venue and status; detail opens. SF-08 seen |
| TC-RES-03 | Times in venue and device time zone | Medium | Fail | [SF-10](#sf-10) |
| TC-RES-04 | Search for an athlete or team | Medium | Fail | [SF-09](#sf-09), [SF-11](#sf-11) |
| TC-RES-05 | Live results while an event is running | High | Blocked | The Games ended on 26 September 2026; no event is live |
| TC-RES-06 | Final results and medal standings | High | Pass | Men's 10,000 m final is marked Official; winner matches the press. SF-08 seen |
| TC-RES-07 | Follow a favourite athlete and get a notification | Medium | Blocked | No events left to follow; the app declares no notification permission |
| TC-RES-08 | Poor or no network | High | Pass | No crash; shows a loading error, retries, and loads once the network is back (works as intended) |
| TC-RES-09 | Large text and screen reader | Medium | Fail | [SF-02](#sf-02), [SF-07](#sf-07) |
| TC-RES-10 | Language switch | Low | Fail | [SF-12](#sf-12) |
| TC-TIM-01 | Finish time appears quickly after a finish | High | Blocked | Needs a live timed event |
| TC-TIM-02 | Same time shown everywhere | High | Blocked | Needs the TV graphic and venue screen during a live event |
| TC-TIM-03 | Ties and equal times | Medium | Pass | Checked on the results website (same data as the app) |
| TC-TIM-04 | Status codes such as DNF, DNS, DSQ | Medium | Pass | DNF shown with no rank, below finishers, with a legend |
| TC-TV-01 | TV graphic matches the official result | High | Blocked | Needs the live broadcast; replays were not checked |
| TC-TV-02 | Long names and special characters on the graphic | Medium | Blocked | Needs the live broadcast; replays were not checked |
| TC-TV-03 | Graphic readable on a phone and a TV | Low | Blocked | Needs the live broadcast; replays were not checked |
| TC-TV-04 | Graphic updates when a result changes | Medium | Blocked | Needs the live broadcast at the moment a result is corrected |
| TC-ACC-01 | Entering the venue with a valid ticket or badge | High | Blocked | Needs your own ticket at a venue; the Games are over |
| TC-ACC-02 | Re-entry and the fan's experience of a refused scan | Medium | Blocked | Needs your own ticket at a venue; the Games are over |

## Android app bugs

<a id="sf-01"></a>
### SF-01: Back gesture never exits the app from the home screen

**Steps**

1. Open the Santa Fe 2026 app. It opens on Schedule > Days.
2. Press Android Back (or swipe back from the screen edge).

**Expected:** The app exits to the phone's home screen, or asks you to press Back again to exit, following Android's core app quality guidelines.

**Actual:** Nothing happens. The app stays on Schedule > Days with no feedback across 6 presses in a row and after a fresh launch.

**Note:** In-app Back navigation works properly (e.g., Medals > Back returns to Schedule).

**Severity:** Medium. **Priority:** P2. **Test case:** exploratory.

<a id="sf-02"></a>
### SF-02: Layout breaks at 200% system text size

**Steps**

1. In Android Settings > Display > Display size and text, set Font size to the largest step (200%).
2. Open the app on Schedule > Days.

**Expected:** Containers expand vertically and horizontally to accommodate 200% font scaling without text clipping or overflow (WCAG 2.2 SC 1.4.4 Resize Text).

**Actual:** The date cards keep a fixed height, clipping "SUN" and "Sep" on the selected card and "Sep" on the others. Sport names overflow their cards: "Artistic Gymnastics" pushes its arrow off-screen and "Equestrian Dressage" runs past the right edge.

**Severity:** Medium. **Priority:** P2. **Test case:** TC-RES-09. **Evidence:**

<img src="screenshots/sf-02-200-percent-text.png" alt="Schedule at 200% text size with clipped date cards" width="300" height="673">

<a id="sf-03"></a>
### SF-03: Menu text contrast is 3.99:1, below the 4.5:1 minimum

**Steps**

1. Open the app.
2. Tap the menu icon at the top right.

**Expected:** Navigation menu text meets the WCAG 2.2 AA minimum contrast ratio of 4.5:1.

**Actual:** White menu text (#FDFDFD, about 21 CSS px, regular weight) over the translucent grey panel (#7E7E7E) gives a 3.99:1 contrast ratio, failing the 4.5:1 threshold for non-bold text under 24 px.

**Severity:** Low. **Priority:** P3. **Test case:** exploratory. **Evidence:**

<img src="screenshots/sf-03-menu-contrast.png" alt="Open menu with white text on a grey panel" width="300" height="673">

<a id="sf-09"></a>
### SF-09: Athlete search misses names with accents

**Steps**

1. Open Menu > Participants.
2. Search "Abaroa". The result is ABAROA César (Rowing, CHI).
3. Search "Abaroa Cesar", typed without the accent, then search "Cesar".

**Expected:** Accents don't change the results: "Abaroa Cesar" and "Cesar" both find ABAROA César.

**Actual:** "Abaroa Cesar" returns "No results for these filters", and "Cesar" lists AGUIRRE Cesar first with no ABAROA César above it. Two plain words work ("Catrofe Santiago" finds Santiago Catrofe), so the accent is the cause. Phone keyboards and many fans leave accents out, and accented names are common at this event (César, López, Sebastián, Agüero).

**Severity:** Medium. **Priority:** P2. **Test case:** TC-RES-04. **Evidence:**

<img src="screenshots/sf-09-search-abaroa.png" alt="Search Abaroa finds ABAROA César" width="300" height="673"> <img src="screenshots/sf-09-search-abaroa-cesar-no-results.png" alt="Search Abaroa Cesar returns no results" width="300" height="673">

<a id="sf-10"></a>
### SF-10: With "My time", the daily schedule lists late events under the venue's date

**Steps**

1. Set the phone's time zone to Asia/Tokyo (UTC+9).
2. In the app menu, set Time to "My time".
3. Open Disciplines > Archery > Schedule > Daily and pick Fri 25 Sep.
4. Scroll to the Men's Individual Compound Gold Medal Match and open it.

**Expected:** An event converted to the phone's time zone is listed under the converted date, with times in order. Nothing is off by an hour or a day.

**Actual:** Times convert correctly (09:20 venue time shows as 15:20 in Riyadh and 21:20 in Tokyo), but the list keeps the venue's date. Under Fri 25 Sep the list runs 21:20 and then 04:13, 04:26 and 04:39, while the match's own detail page says "Sep 26, 04:39". The same event shows two different dates.

**Severity:** Medium. **Priority:** P2. **Test case:** TC-RES-03. **Evidence:**

<img src="screenshots/sf-10-my-time-list-25-sep.png" alt="Daily list for 25 Sep showing 04:13 to 04:39 matches" width="300" height="673"> <img src="screenshots/sf-10-my-time-detail-26-sep.png" alt="Match detail showing Sep 26, 04:39" width="300" height="673">

<a id="sf-11"></a>
### SF-11: A misspelled athlete name returns no results or suggestions

**Steps**

1. Open Menu > Participants.
2. Search "Catrofe": Santiago Catrofe is found. "Catro" also finds him.
3. Search "Catrofee" (one extra letter).

**Expected:** The closest match (Catrofe) is suggested, as the test case expects for partial or misspelled names.

**Actual:** "No results for these filters", with no suggestions.

**Severity:** Low. **Priority:** P3. **Test case:** TC-RES-04. **Evidence:**

<img src="screenshots/sf-11-misspelled-no-results.png" alt="Search Catrofee returns no results" width="300" height="673">

<a id="sf-12"></a>
### SF-12: Some labels stay in English after switching to Español

**Steps**

1. In the app menu, change English to Español.
2. Read the menu, the Medallero page and a discipline's tabs.

**Expected:** All labels change language, with athlete names and times unchanged.

**Actual:** Most labels translate (Calendario, Medallero, Medalla, Oficial, "26 sept"), and names and scores stay the same. A few stay in English: "OFF" next to Favoritos, "Tickets" in the menu (the organiser's own site uses "entradas"), "Rk" on the medal table, and "RECORDS" on the discipline tabs. No raw text keys appear.

**Severity:** Low. **Priority:** P3. **Test case:** TC-RES-10. **Evidence:**

<img src="screenshots/sf-12-spanish-menu.png" alt="Spanish menu with OFF and Tickets in English" width="300" height="673">

## Web results site bugs

These defects originate in [results.santafe2026.org](https://results.santafe2026.org/#/medals/standings), the web app wrapped by the Android app.

<a id="sf-05"></a>
### SF-05: Pinch-zoom is disabled on the results site

**Steps**

1. Open the results site on a phone.
2. Try to pinch-zoom the medal table.

**Expected:** Users can zoom in to at least 200% (WCAG 2.2 SC 1.4.4 Resize Text).

**Actual:** The page's viewport tag includes `user-scalable=0` (`width=device-width, initial-scale=1.0, user-scalable=0, viewport-fit=cover`). Browsers that honour it block pinch-zoom, and Lighthouse flags it as an accessibility failure. Found in the page code; not yet tried by pinching on a physical phone.

**Severity:** Medium. **Priority:** P2. **Test case:** exploratory.

<a id="sf-06"></a>
### SF-06: "Sort by total" control lacks an accessible label and keyboard support

**Steps**

1. Open Medals > Medal standings.
2. Inspect the column header after "B", or try to reach it with the Tab key.

**Expected:** A `<button>` with an accessible name such as "Sort by total medals" that the Tab and Enter keys can reach.

**Actual:** Implemented as a plain `<div>` holding only an icon and a sort arrow, with no text, `aria-label`, `role` or `tabindex`. Screen readers announce nothing for it, and keyboard users cannot focus it.

**Severity:** Low. **Priority:** P3. **Test case:** exploratory.

<a id="sf-07"></a>
### SF-07: Medal table lacks semantic table markup for screen readers

**Steps**

1. Open Medals > Medal standings.
2. Inspect the table markup, or read it with a screen reader.

**Expected:** Semantic HTML `<table>` markup with `<th>` header cells (or equivalent ARIA table roles), so each number is read with its column: Gold, Silver, Bronze, Total.

**Actual:** Rows and headers are generic `<div>` elements. Headers use single letters (G, S, B) and an unlabelled icon for Total, so a screen reader would announce bare numbers (e.g., "1 BRA Brazil 122 107 83 312"). Identified from the page markup; not yet confirmed with TalkBack or NVDA.

**Severity:** Medium. **Priority:** P2. **Test case:** TC-RES-09.

<a id="sf-08"></a>
### SF-08: Floating Back button overlaps content and lacks an accessible name

**Steps**

1. Open Medals at phone width (the app, or the site at 375 px wide).
2. Look at the bottom-left corner of the medal table.

**Expected:** Floating UI controls do not obscure content, and the control exposes an accessible "Back" label.

**Actual:** A fixed 35 × 35 dp black button sits over the left edge of the table on narrow screens, hiding Paraguay's rank "9" in both the site and the app. In the app it also covered the first rank of the gymnastics results and a start time in the athletics schedule. It is an unlabelled `<div>` without `role="button"` or `tabindex`.

**Severity:** Low. **Priority:** P3. **Test case:** TC-RES-02, TC-RES-06. **Evidence:**

<img src="screenshots/sf-08-back-button-covers-rank.png" alt="Medal standings with the back button covering Paraguay's rank" width="300" height="673">

## Low-priority observations (not logged as bugs)

- **Font compression:** The results site loads 4 TTF font files (about 610 KB of its 3.2 MB total) where WOFF2 would cut font size roughly in half.
- **Heading hierarchy:** The [santafe2026.ar](https://santafe2026.ar) home page has 3 top-level (H1) headings instead of 1.

## What passed

- **Medal table accuracy:** All 14 rows add up (e.g., Brazil 122 + 107 + 83 = 312). Gold and silver totals match at 448 each, ranking order is correct, and the app shows the same numbers as the website.
- **Final result vs press:** In the men's 10,000 m final, Santiago Catrofe (URU) won gold in 28:16.79, marked Official. [la diaria](https://ladiaria.com.uy/deporte/articulo/2026/9/odesur-2026-oro-y-record-sudamericano-para-santiago-catrofe) reports the same gold on 22 September, as that day's second medal event, matching the app's schedule order.
- **Ties:** In the men's floor exercise qualification, equal totals are split by the higher execution score, and two identical scores share rank 13, with the next rank 15.
- **Status codes:** Two runners who did not finish the 10,000 m show "DNF", no rank, below the finishers, with a legend.
- **Time zone conversion:** The "Venue time" and "My time" settings convert correctly (6 h for Riyadh, 12 h for Tokyo), and the app picks up a phone time-zone change without a restart. Only the list's date is wrong (SF-10).
- **Stability:** 0 crashes and 0 ANRs ("app not responding") in the Android crash log across all tests.
- **Offline handling:** An offline launch shows a loading error and retries, and the app loads by itself once the network is back. This works as intended.
- **Rotation:** Landscape layout works with no clipped content.
- **Startup time:** Cold start measured 3.5 s on both tries, under Android Vitals' 5 s "excessive" threshold (emulator timing).
- **Permissions:** Requests only internet, network state, wake lock, foreground service and boot-completed. No location, camera or contacts.
- **Security basics:** WebView debugging is off in this release build.
- **External links:** Tickets opens in Chrome, outside the app.
- **Website health:** 0 console errors, all 42 network requests returned 200, 0 broken images, every image has alt text, and no horizontal scrolling at 375 px.

## Scope and limits

- **Access level:** Testing was read-only, as an ordinary user of the public app and site, without access to Bornan's systems or source code.
- **Excluded flows:** Buying tickets, the store, signing in (SSO), favourites, and anything that sends data were not tested. No load, security or negative API tests were run, as those require owner permission.
- **Device coverage:** One emulated Android 16 phone. No physical phones, no iOS, and no older Android versions.
- **Screen readers:** SF-06 and SF-07 were identified from page markup and have not yet been confirmed with TalkBack or NVDA.
- **Languages:** The app offers English and Español; both were checked (see SF-12). The emulator's command-line input cannot type accented letters, so searches containing an accent (for example "César") were not tried; SF-09 covers the reverse case.
