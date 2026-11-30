# Santa Fe 2026 app: QA bug report

Test cycle: 29–30 November 2026. The Santa Fe 2026 app and its results website were tested on 30 November 2026.

## Summary

The Santa Fe 2026 Android app (v0.14.37) is stable and shows correct results, but it has 12 usability and accessibility bugs: 6 medium, 6 low, none critical.

The app is a Capacitor wrapper around Bornan's results web app, [results.santafe2026.org](https://results.santafe2026.org/#/medals/standings), so bugs in that web app also show inside the app. Fix first: the Back gesture never leaves the app (SF-01), 200% text breaks the layout (SF-02), athlete search misses names with accents (SF-09), and "My time" files late events under the wrong day (SF-10).

Of the 20 domain test cases, 5 passed, 5 failed and 10 are blocked, mostly because the Games ended on 26 September 2026 and need a live event, broadcast or venue to test.

| ID | Bug | Where | Severity | Priority |
| --- | --- | --- | --- | --- |
| [SF-01](#sf-01) | Back gesture never exits the app from the home screen | App | Medium | P2 |
| [SF-02](#sf-02) | Layout breaks at 200% system text size | App | Medium | P2 |
| [SF-03](#sf-03) | Menu text contrast 3.99:1, below the 4.5:1 minimum | App | Low | P3 |
| [SF-04](#sf-04) | Offline error doesn't say the phone is offline and shows no saved results | App | Low | P3 |
| [SF-05](#sf-05) | Pinch-zoom turned off on the results site | Web | Medium | P2 |
| [SF-06](#sf-06) | "Sort by total" control has no label and no keyboard access | Web (same code in app) | Low | P3 |
| [SF-07](#sf-07) | Medal table has no table structure for screen readers | Web (same code in app) | Medium | P2 |
| [SF-08](#sf-08) | Floating back button covers content and has no label | Web and app | Low | P3 |
| [SF-09](#sf-09) | Athlete search misses names with accents ("Cesar" doesn't find "César") | App (same code on web) | Medium | P2 |
| [SF-10](#sf-10) | With "My time", the daily schedule files late events under the venue's date | App (same code on web) | Medium | P2 |
| [SF-11](#sf-11) | A misspelled athlete name returns no results or suggestions | App (same code on web) | Low | P3 |
| [SF-12](#sf-12) | Some labels stay in English after switching to Español | App (same code on web) | Low | P3 |

## Test environment

| | Android app | Web results site |
| --- | --- | --- |
| Device | Android Emulator 37.3.10, Pixel 10 hardware profile (model sdk_gphone64_x86_64), 1080 x 2424 px at 420 dpi, 4 GB RAM | Desktop PC, plus a 375 x 812 px phone-sized viewport |
| OS | Android 16 (API 36), Google Play system image, build BE2A.250530.026.D1, security patch 2025-07-05 | Windows 11 Home 10.0.26200 |
| Browser / WebView | Android System WebView 133.0.6943.137 | Chromium 156.0.8078.100 (Claude desktop app browser) |
| Build / URL | Santa Fe 2026 v0.14.37 (versionCode 1437), package `net.bornan.wrs.jsud2026`, installed from Google Play; web bundle v0.14.81 (shown in the app footer) | [results.santafe2026.org](https://results.santafe2026.org/#/medals/standings) and [santafe2026.ar](https://santafe2026.ar) |
| Language | English (device language); Español for TC-RES-10 | English |
| Time zone | Asia/Riyadh (UTC+3); Asia/Tokyo (UTC+9) for TC-RES-03 | Asia/Riyadh |
| Network | Emulator Wi-Fi; airplane mode for the offline test | Normal internet connection |
| Date run | 30 November 2026 | 30 November 2026 |

Host PC for the emulator: Windows 11 Home 10.0.26200, AMD Ryzen 5 7600X, 32 GB RAM, Windows Hypervisor Platform acceleration. Emulator timings, such as the 3.5 s cold start, may differ on a real phone.

## Test case results

Cases come from the "Domain Test Cases" tab of the project's Google Sheet. All runs below were on 30 November 2026.

| ID | Test case | Result | Bugs / reason |
| --- | --- | --- | --- |
| TC-RES-01 | Install and first launch | Pass | Opened on Schedule in 3.5 s; no permission prompts |
| TC-RES-02 | Browse the event schedule | Pass | Sessions in time order with venue and status; detail opens. SF-08 seen |
| TC-RES-03 | Times in venue and device time zone | Fail | [SF-10](#sf-10) |
| TC-RES-04 | Search for an athlete or team | Fail | [SF-09](#sf-09), [SF-11](#sf-11) |
| TC-RES-05 | Live results while an event is running | Blocked | The Games ended on 26 September 2026; no event is live |
| TC-RES-06 | Final results and medal standings | Pass | Men's 10,000 m final is marked Official; winner matches the press. SF-08 seen |
| TC-RES-07 | Follow a favourite athlete and get a notification | Blocked | No events left to follow; the app declares no notification permission |
| TC-RES-08 | Poor or no network | Fail | [SF-04](#sf-04) |
| TC-RES-09 | Large text and screen reader | Fail | [SF-02](#sf-02), [SF-07](#sf-07) |
| TC-RES-10 | Language switch | Fail | [SF-12](#sf-12) |
| TC-TIM-01 | Finish time appears quickly after a finish | Blocked | Needs a live timed event |
| TC-TIM-02 | Same time shown everywhere | Blocked | Needs the TV graphic and venue screen during a live event |
| TC-TIM-03 | Ties and equal times | Pass | Checked on the results website (same data as the app) |
| TC-TIM-04 | Status codes such as DNF, DNS, DSQ | Pass | DNF shown with no rank, below finishers, with a legend |
| TC-TV-01 to TC-TV-04 | TV results graphic | Blocked | Need the live broadcast; replays were not checked |
| TC-ACC-01, TC-ACC-02 | Venue access control | Blocked | Need your own ticket at a venue; the Games are over |

## Bugs

<a id="sf-01"></a>
### SF-01: Back gesture never exits the app from the home screen

**Environment:** Android app column above.

**Steps to reproduce**

1. Open the Santa Fe 2026 app. It opens on Schedule > Days.
2. Press Android Back (or swipe back from the screen edge).

**Expected result:** the app closes to the phone's home screen, or asks you to press Back again to exit.

**Actual result:** nothing happens. The app stays on Schedule with no message, after 6 presses in a row and again after a fresh launch. Back works inside the app: Medals > Back returns to Schedule.

**Evidence:** a screenshot after 6 Back presses was pixel-identical to the launch screen (0.0% difference).

**Severity:** Medium. **Priority:** P2. **Reproducible:** always (2 of 2 launches). **Related test case:** exploratory.

<a id="sf-02"></a>
### SF-02: Layout breaks at 200% system text size

**Environment:** Android app column above.

**Steps to reproduce**

1. In Android Settings > Display > Display size and text, set Font size to the largest step (200%).
2. Open the app on Schedule > Days.

**Expected result:** text grows and the cards grow with it, with nothing cut off (WCAG 2.2 SC 1.4.4 Resize Text).

**Actual result:** the date cards keep a fixed height, so "SUN" and "Sep" are cut off on the selected card and "Sep" is clipped on the others. Sport names overflow their cards: "Artistic Gymnastics" pushes its arrow off-screen and "Equestrian Dressage" runs past the right edge.

**Evidence:**

<img src="screenshots/sf-02-200-percent-text.png" alt="Schedule at 200% text size with clipped date cards" width="300" height="673">

**Severity:** Medium. **Priority:** P2. **Reproducible:** always. **Related test case:** TC-RES-09.

<a id="sf-03"></a>
### SF-03: Menu text contrast is 3.99:1, below the 4.5:1 minimum

**Environment:** Android app column above.

**Steps to reproduce**

1. Open the app.
2. Tap the menu icon at the top right.

**Expected result:** menu text meets the WCAG 2.2 AA minimum contrast of 4.5:1.

**Actual result:** white text (#FDFDFD) sits on a see-through grey panel (#7E7E7E), which measures 3.99:1. The text is about 21 CSS px in regular weight, so the 4.5:1 rule applies.

**Evidence:**

<img src="screenshots/sf-03-menu-contrast.png" alt="Open menu with white text on a grey panel" width="300" height="673">

**Severity:** Low. **Priority:** P3. **Reproducible:** always. **Related test case:** exploratory.

<a id="sf-04"></a>
### SF-04: Offline error doesn't say the phone is offline and shows no saved results

**Environment:** Android app column above, airplane mode on.

**Steps to reproduce**

1. Turn on airplane mode.
2. Force-stop the app and open it again.

**Expected result:** a message saying the phone is offline, plus the results already loaded before. The Games ended on 26 September, so the data no longer changes.

**Actual result:** a black splash screen with "Loading error! retrying in 23 seconds", no reason and no saved data. The grey text (#757575 on #020D0B) measures 4.28:1, just under 4.5:1. Recovery works: once the network is back, the app loads by itself on the next retry.

**Evidence:**

<img src="screenshots/sf-04-offline-launch.png" alt="Offline launch showing Loading error, retrying in 23 seconds" width="300" height="673">

**Severity:** Low. **Priority:** P3. **Reproducible:** always. **Related test case:** TC-RES-08.

<a id="sf-05"></a>
### SF-05: Pinch-zoom is turned off on the results site

**Environment:** Web results site column above.

**Steps to reproduce**

1. Open the results site on a phone.
2. Try to pinch-zoom the medal table.

**Expected result:** people can zoom in to at least 200% (WCAG 2.2 SC 1.4.4 Resize Text).

**Actual result:** the page's viewport tag is `width=device-width, initial-scale=1.0, user-scalable=0, viewport-fit=cover`. Browsers that honour `user-scalable=0` block pinch-zoom, and Lighthouse flags it as an accessibility failure. Found in the page code; not yet tried by pinching on a physical phone.

**Severity:** Medium. **Priority:** P2. **Reproducible:** always. **Related test case:** exploratory.

<a id="sf-06"></a>
### SF-06: "Sort by total" control has no label and no keyboard access

**Environment:** Web results site column above.

**Steps to reproduce**

1. Open Medals > Medal standings.
2. Inspect the column header after "B", or try to reach it with the Tab key.

**Expected result:** a button with a name such as "Sort by total medals" that the Tab and Enter keys can reach.

**Actual result:** the control is a `div` holding only an icon and a sort arrow, with no text, `aria-label`, `role` or `tabindex`. Screen readers announce nothing for it, and keyboard users cannot reach it.

**Severity:** Low. **Priority:** P3. **Reproducible:** always. **Related test case:** exploratory.

<a id="sf-07"></a>
### SF-07: Medal table has no table structure for screen readers

**Environment:** Web results site column above.

**Steps to reproduce**

1. Open Medals > Medal standings.
2. Inspect the table markup, or read it with a screen reader.

**Expected result:** a real `table` with header cells (or ARIA table roles), so each number is read with its column: Gold, Silver, Bronze, Total.

**Actual result:** rows and headers are plain `div` elements. The G, S and B headers are single letters, and the Total header is an icon with no text. A screen reader would read "1 BRA Brazil 122 107 83 312" with no column names. Based on the page markup; not yet checked with TalkBack or NVDA.

**Severity:** Medium. **Priority:** P2. **Reproducible:** always. **Related test case:** TC-RES-09.

<a id="sf-08"></a>
### SF-08: Floating back button covers content and has no label

**Environment:** both columns above.

**Steps to reproduce**

1. Open Medals at phone width (the app, or the site at 375 px wide).
2. Look at the bottom-left corner of the medal table.

**Expected result:** floating controls don't cover content, and the button is announced as "Back".

**Actual result:** a fixed black back button, 35 x 35 dp, sits over the rank column and hid Paraguay's rank "9" in both the site and the app. In the app it also covered the first rank of the gymnastics results and a start time in the athletics schedule. It is a `div` with no label, `role` or `tabindex`.

**Evidence:**

<img src="screenshots/sf-08-back-button-covers-rank.png" alt="Medal standings with the back button covering Paraguay's rank" width="300" height="673">

**Severity:** Low. **Priority:** P3. **Reproducible:** always. **Related test case:** TC-RES-02, TC-RES-06.

<a id="sf-09"></a>
### SF-09: Athlete search misses names with accents

**Environment:** Android app column above.

**Steps to reproduce**

1. Open Menu > Participants.
2. Search "Abaroa". The result is ABAROA César (Rowing, CHI).
3. Search "Abaroa Cesar", typed without the accent.
4. Search "Cesar".

**Expected result:** accents don't change the results: "Abaroa Cesar" and "Cesar" both find ABAROA César.

**Actual result:** "Abaroa Cesar" returns "No results for these filters", and "Cesar" lists AGUIRRE Cesar first with no ABAROA César above it. Two plain words work ("Catrofe Santiago" finds Santiago Catrofe), so the accent is the cause. Phone keyboards and many fans leave accents out, and accented names are common in this event (César, López, Sebastián, Agüero).

**Evidence:**

<img src="screenshots/sf-09-search-abaroa.png" alt="Search Abaroa finds ABAROA César" width="300" height="673"> <img src="screenshots/sf-09-search-abaroa-cesar-no-results.png" alt="Search Abaroa Cesar returns no results" width="300" height="673">

**Severity:** Medium. **Priority:** P2. **Reproducible:** always. **Related test case:** TC-RES-04.

<a id="sf-10"></a>
### SF-10: With "My time", the daily schedule files late events under the venue's date

**Environment:** Android app column above, phone time zone Asia/Tokyo (UTC+9).

**Steps to reproduce**

1. Set the phone's time zone to Asia/Tokyo.
2. In the app menu, set Time to "My time".
3. Open Disciplines > Archery > Schedule > Daily and pick Fri 25 Sep.
4. Scroll to the Men's Individual Compound Gold Medal Match and open it.

**Expected result:** an event converted to the phone's time zone is listed under the converted date, with times in order. Nothing is off by an hour or a day.

**Actual result:** times convert correctly (09:20 venue time shows as 15:20 in Riyadh and 21:20 in Tokyo), but the list keeps the venue's date. Under Fri 25 Sep the list runs 21:20 and then 04:13, 04:26 and 04:39, while the match's own detail page says "Sep 26, 04:39". The same event shows two different dates.

**Evidence:**

<img src="screenshots/sf-10-my-time-list-25-sep.png" alt="Daily list for 25 Sep showing 04:13 to 04:39 matches" width="300" height="673"> <img src="screenshots/sf-10-my-time-detail-26-sep.png" alt="Match detail showing Sep 26, 04:39" width="300" height="673">

**Severity:** Medium. **Priority:** P2. **Reproducible:** always. **Related test case:** TC-RES-03.

<a id="sf-11"></a>
### SF-11: A misspelled athlete name returns no results or suggestions

**Environment:** Android app column above.

**Steps to reproduce**

1. Open Menu > Participants.
2. Search "Catrofe": Santiago Catrofe is found. "Catro" also finds him.
3. Search "Catrofee" (one extra letter).

**Expected result:** the closest match (Catrofe) is suggested, as the test case expects for partial or misspelled names.

**Actual result:** "No results for these filters", with no suggestions.

**Evidence:**

<img src="screenshots/sf-11-misspelled-no-results.png" alt="Search Catrofee returns no results" width="300" height="673">

**Severity:** Low. **Priority:** P3. **Reproducible:** always. **Related test case:** TC-RES-04.

<a id="sf-12"></a>
### SF-12: Some labels stay in English after switching to Español

**Environment:** Android app column above, app language set to Español.

**Steps to reproduce**

1. In the app menu, change English to Español.
2. Read the menu, the Medallero page and a discipline's tabs.

**Expected result:** all labels change language, with athlete names and times unchanged.

**Actual result:** most labels translate (Calendario, Medallero, Medalla, Oficial, "26 sept"), and names and scores stay the same. A few stay in English: "OFF" next to Favoritos, "Tickets" in the menu (the organiser's own site uses "entradas"), "Rk" on the medal table, and "RECORDS" on the discipline tabs. No raw text keys appear.

**Evidence:**

<img src="screenshots/sf-12-spanish-menu.png" alt="Spanish menu with OFF and Tickets in English" width="300" height="673">

**Severity:** Low. **Priority:** P3. **Reproducible:** always. **Related test case:** TC-RES-10.

Minor, not filed as bugs: the results site loads 4 TTF font files (about 610 KB of its 3.2 MB) where WOFF2 would be about half the size, and the [santafe2026.ar](https://santafe2026.ar) home page has 3 top-level (H1) headings instead of 1.

## What passed

| Check | Result |
| --- | --- |
| Medal table accuracy | All 14 rows add up (e.g. Brazil 122 + 107 + 83 = 312). Gold and silver totals match at 448 each, ranking order is correct, and the app shows the same numbers as the web site. |
| Final result vs press | Men's 10,000 m final: Santiago Catrofe (URU) gold, 28:16.79, marked Official. [la diaria](https://ladiaria.com.uy/deporte/articulo/2026/9/odesur-2026-oro-y-record-sudamericano-para-santiago-catrofe) reports the same gold on 22 September as that day's second medal event, matching the app's schedule order. |
| Ties | Men's floor qualification: equal totals are split by the higher execution score, and two identical scores share rank 13, with the next rank 15. |
| Status codes | Two runners who did not finish the 10,000 m show "DNF", no rank, below the finishers, with a legend. |
| Time zone conversion | "Venue time" and "My time" settings convert correctly (6 h Riyadh, 12 h Tokyo); the app picks up a phone time-zone change without a restart. Only the list's date is wrong (SF-10). |
| Stability | 0 crashes and 0 ANRs ("app not responding") in the Android crash log across all tests. |
| Offline recovery | After an offline launch, the app loaded by itself on the next retry once the network was back. |
| Rotation | Landscape layout works with no clipped content. |
| Startup time | Cold start 3.5 s on both tries, under Android vitals' 5 s "excessive" threshold (emulator timing). |
| Permissions | Asks only for internet, network state, wake lock, foreground service and boot-completed. No location, camera or contacts. |
| Security basics | WebView debugging is off in this release build. |
| External links | Tickets opens in Chrome, outside the app. |
| Web site | No console errors, all 42 network requests returned 200, no broken images, every image has alt text, no sideways scrolling at 375 px. |

## Scope and limits

Testing was read-only, as an ordinary user of the public app and site, without access to Bornan's systems or source code.

- **Not tested:** buying tickets, the store, signing in (SSO), and anything that sends data. No load, security or negative API tests were run, because those need the owner's permission.
- **Device coverage:** one emulated Android 16 phone. No physical phones, no iOS, no older Android versions.
- **Screen readers:** SF-06 and SF-07 come from the page markup and were not confirmed with TalkBack or NVDA.
- **Accents typed:** the emulator's command-line input cannot type accented letters, so searches with an accent (for example "César") were not tried; SF-09 covers the reverse case.
