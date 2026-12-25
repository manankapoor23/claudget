# Changelog

All notable changes to claudget. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions follow
[SemVer](https://semver.org/). Downloads for each release are on the
[Releases page](https://github.com/manankapoor23/claudget/releases).

## [0.3.10] — 2026-12-25

### Security

- **Electron 42.11.18.** Stops trusting the compromised eMudhra intermediate
  certificates. A build setting had kept packaging the older Electron; it now
  follows the installed version, and a test checks the two match.
- Up-to-date Vite, Next.js (website), zod, tar and other build tools.

### Fixed

- Moving to zod 4 would have reset your other settings whenever you changed
  one. Caught before release; settings changes now touch only what you change.

## [0.3.9] — 2026-11-05

### Added

- **5-hour windows left.** The weekly limit says how many full 5-hour windows
  your week still holds ("5 more 5-hour windows"), from the window sizes
  claudget has learned. "At limit" and "Full by" still show instead when they
  apply.

### Changed

- **The 5-hour limit is always listed first,** then the weekly one, so the rows
  no longer swap places as your usage moves. The limit closest to running out
  still shows in amber or red.
- **"Resets in 2h 14m"** instead of "2h 14m left", on both limits.
- Activity → Where you used it says that Chat, Cowork and claude.ai aren't in
  those numbers, though they still count toward your plan limits.

## [0.3.8] — 2026-11-01

### Fixed

- **A fresh 5-hour window no longer shows as 100%.** Right after a reset,
  Anthropic reports usage under 1% as a number like `1` (meaning 1%), and
  claudget read it as a fraction: 1% showed as 100% "At limit" and could fire
  the 95% alert, until usage passed 1%. Usage is now always read as the
  percentage it is, matching Claude Code's `/usage`.

## [0.3.7] — 2026-11-01

### Added

- **Context window, per session.** Every running Claude Code session shows how
  full its context is: "41% context" in the menu-bar dropdown, and "Context 41%
  · 412k of 1M tokens" in the Sessions list. Measured the way Claude Code
  measures it, against a 200K or 1M window; amber from 75%, red from 90%.
- **What a full limit holds.** Insights shows what fills a 5-hour and a weekly
  window, in API value and in tokens, learned from Anthropic's readings. It
  appears after a few windows.
- **The prompt cache.** Insights shows how much of your prompt was served from
  the cache over 30 days, and what that saved at API prices.
- **Before your week resets.** A day before your weekly limit resets, one
  notification if less than half of it is used. Settings → Alerts.
- **A sweep for a new week.** When your weekly limit resets, the notch line
  sweeps once round the notch, even if the week began while your Mac slept.

### Changed

- **Prices are per model version.** Every Opus was priced at the Opus 4 rate,
  three times what Opus 4.5 and later cost; Opus 5.5, Sonnet 5.x and Fable
  were off too, and 1-hour cache writes were priced as 5-minute ones. Every
  "API value" figure is now correct, and much lower for Opus users. The live
  limit estimate re-learns from your next reading.
- **Claude app users get the right steps.** If you only use the Claude app,
  claudget no longer tells you to run a `claude` command you don't have: it
  explains that the app keeps its login to itself, and shows how to install
  Claude Code and sign in once.
- Model names like Opus 5 and Fable 5 now show their version.

## [0.3.6] — 2026-10-31

### Added

- **Notch line colours.** Settings → General → Notch line colours: pick the
  line's colour for low (under 70%), medium (70 to 89%) and high (90% and up)
  from a colour wheel, with a preview of the notch. The hover card's bar
  follows. Reset brings back orange, amber and red.
- **Mac update notice.** Every 6 hours claudget asks GitHub whether a newer
  version is out. If one is, the menu-bar dropdown and Settings → About say
  so. **Download** fetches the installer for your Mac, checks it against
  GitHub's SHA-256 and opens it, without the "damaged" warning. Installed with
  Homebrew, it shows `brew upgrade claudget` instead. Only versions after
  0.3.6 can be announced this way, so this one still comes by hand.
- **Settings → Data → Check for new versions.** Switch update checks off on
  every platform, Windows and Linux auto-update included.

### Changed

- The limits poll row in Settings → Data is now **Check limits**, so it doesn't
  read like the update check.

## [0.3.5] — 2026-10-31

### Added

- **Settings → General → Notch card.** Turn off the card that drops when you
  hover the notch, if another notch app needs the hover. The line stays;
  clicking the notch no longer opens claudget while the card is off.

### Fixed

- **The notch line fits a MacBook Pro's notch.** On 14" and 16" MacBook Pros,
  macOS reports a notch a little bigger than the real cutout, so the line
  floated outside it with menu bar showing in between. It's now traced round
  the cutout itself, at every display scaling. MacBook Airs keep the fit they
  had, which already matched.

## [0.3.4] — 2026-10-30

### Added

- **A refresh button**, in the menu-bar popover beside Live and beside
  "Updated …" in the dashboard. It rescans your transcripts and checks your
  plan limits now. After a click it waits 10 seconds before the next one, so
  repeated clicks can't hammer Anthropic's rate-limited endpoint.
- **Where each session ran.** Sessions are tagged CLI, VS Code, Claude app or
  Agent SDK, from what Claude Code already records in its transcripts, and
  Activity shows how your last 30 days split between them. No new files are
  read. The desktop app's Chat and Cowork keep no usage on your Mac, so they
  still only show up in the plan %.
- **Install with Homebrew on macOS**: `brew tap manankapoor23/tap`,
  `brew trust manankapoor23/tap`, `brew install --cask claudget`. Then
  `brew upgrade --cask claudget` gets new versions, and the first-launch
  block is handled for you.

## [0.3.3] — 2026-10-15

### Added

- **The notch line (macOS).** On MacBooks with a notch, a thin line traces the
  notch's outline to show how much of your 5-hour limit you've used: orange,
  then amber from 70% and red from 90%, with a bright comet travelling along
  it. Hover the notch for a card with both limits, the reset time and "Full
  by"; click it to open the popover. On by default on notched Macs; turn it off
  in Settings → General → Notch line. Reduce Motion stops the travelling.
- **Settings → Alerts → Send test notification**, with a line saying whether the last one got through and, if your system refused it, a button to its notification settings.

### Security

- **Electron 42.11.12** (from 42.4.1), which picks up Electron's and Chromium's security fixes since June.

### Fixed

- **Limit alerts on macOS now actually arrive.** The Mac app was never signed as a whole, so its code signature still said "Electron" and macOS refused every notification it posted, without a word. It's now ad-hoc signed as claudget, and asks for permission the first time it runs: choose **Allow**.
- **One alert per threshold, not one per refresh.** After a limit window reset, its last reading (often 100%) could linger until the next successful check, and claudget alerted on it again every 1–3 minutes. Expired windows are now ignored, and readings a second apart count as the same window.
- **Budget alerts don't repeat after a restart**, and start over when you change the budget.

## [0.3.2] — 2026-10-04

### Added

- **The 5-hour and weekly % now move live.** Between Anthropic's checks (at most every 3 minutes), the % is estimated from your local usage since the last check, shown as "~63%" in a dimmer ink until the next check confirms it, in the menu bar, the popover, the dashboard, the pill and the floating bar. The tooltip says when it last checked. It's learned from Anthropic's own readings, errs low, and can't see usage on other devices or claude.ai, so the real reading always wins.
- **Choose what the pill shows** (Settings → General → Pill shows): the 5-hour limit (new default), the weekly one, or whichever is higher (the old behaviour).

### Changed

- **About a fifth of the memory.** Left running in the menu bar, claudget used
  1.1–1.6 GB. It now stays around 250 MB. Transcripts are read incrementally
  instead of whole on every rescan, very large lines (pasted images, long tool
  output) are skipped unless they carry usage, and windows are created only
  when you open them.
- **The popover opens where you are.** Clicking the menu-bar item no longer
  switches Spaces or pulls you out of a full-screen app; it drops down over
  whatever you're in, like the system's own menu-bar items.
- **Usage updates in about a third of a second.** Tokens, sessions and activity
  used to lag 1–3 seconds behind Claude Code. Plan limits are now re-checked
  when you open the popover, wake your Mac, or start working after a break,
  never more often than every 3 minutes. The menu-bar item's tooltip says how
  old they are ("Limits as of 14:32").
- **The pill follows the pointer more closely** while you drag it.
- **Lower CPU when idle:** about 0.1%, down from about 4%.

### Windows

- The first launch opens the dashboard and explains where the icon lives,
  including that Windows 11 may hide it behind the ^ next to the clock.
- Ctrl shortcuts (Ctrl+D, Ctrl+, and Ctrl+Q) work and are labelled as Ctrl.
- A sharper tray icon.
- The pill and floating bar stay off the taskbar after Explorer restarts, and
  no longer overlap on smaller screens.

### Linux

- **The AppImage starts on Ubuntu 24.04.** It no longer needs `libfuse2`, and
  it turns off Chromium's sandbox only when the system blocks it.
- **New: a `.deb` package,** which keeps the sandbox on. Recommended on
  Ubuntu.
- The right-click tray menu works, and the popover opens next to the tray.
- No black boxes on desktops without a compositor, and the pill can be clicked
  and dragged.
- Without a system tray (stock GNOME), the dashboard opens instead, so the app
  is never invisible.

### Fixed

- A transcript replaced at the same path (by a sync tool or a restore) is now
  re-read from the start instead of from the old position.

## [0.3.1] — 2026-10-01

### Fixed

- **Dragging the pill could crash the app.** Dragging it against the top or
  left edge of a screen showed an "Error processing argument at index 1" dialog
  over and over. Positions are now cleaned up before the window moves, and a
  move that still fails is logged and ends the drag. (#14)
- **The pill could stick to the cursor or move on its own.** A drag now ends
  however you let go, even outside the pill or when the window loses focus. The
  pill stays exactly where you drop it, and keeps that place after a restart.
  (#15)
- **Activity shows the last 24 hours.** The chart under "Last 24 hours" showed
  every hour of history; it now shows exactly 24 bars.

### Changed

- **The Linux AppImage can now be listed in the AppImage catalog.** It's
  built with gzip instead of xz, which the catalog can read, and its program,
  icon and launcher entry are named `claudget`. It's about 25 MB larger.

## [0.3.0] — 2026-09-25

### Changed

- **claudget now lives in your menu bar.** On macOS both limits sit next to the
  clock as `62% · 31%`; on Windows and Linux it's a tray icon. Click it for a
  popover with both limits, today's tokens and rate, the last 24 hours, and your
  heaviest sessions. The always-on-top window is gone; everything it did is
  still here, spread over views you can turn on as you need them.

- **Each limit shows when you'll run out.** A tick on the bar marks how much of
  the window has passed. When usage is ahead of it, the row shows the time
  you'll hit the limit at your current pace ("Full by 4:01 PM").

- **Plan limits are on by default.** They come from Anthropic's usage endpoint
  using the login Claude Code already stored. Turn off **Track plan limits** in
  Settings to stay fully local.

### Added

- **Limit alerts:** a notification at 80% and 95% of a limit, once per window.
  Pick your own thresholds in **Settings → Alerts**.
- **Floating pill:** one line above your windows showing the limit closest to
  running out. Its outline turns amber, then red, as you get close.
- **Floating bar:** a resizable strip with both limits and today's activity that
  stays on top beside your editor.
- **Dashboard:** Overview, Activity, Sessions and Insights, including how close
  each recent 5-hour and weekly window came to its limit and how often you hit
  it. It's a normal window now; turn on **Keep on top** in Settings if you
  want it to float.
- **Settings** in its own window (General, Alerts, Data, About), and a short
  welcome card on first launch.
- A new app icon and design, with SF Pro on the Mac.

### Fixed

- The app version and the release tag match again. 0.2.5.1 had to ship as
  0.2.6, because Electron needs three-part versions.

## [0.2.5.1] — 2026-09-09

### Fixed

- **Recent sessions now have useful names.** The widget uses the real working
  directory from Claude Code transcripts, preserves project names containing
  hyphens, and adds a short summary of the first meaningful request. Git
  branches and full session details remain available as fallbacks and tooltips.

## [0.2.5] — 2026-08-27

### Changed

- **The plan-usage panel now says why it has nothing to show, and what fixes
  it.** Signing out of Claude Code produced a bare "No Claude credentials
  found.", which read as though the whole widget had stopped. It now names the
  cause, offers the one command that resolves it, and makes clear that tokens,
  cost and burn rate are unaffected — those come from local transcripts and
  don't need a login at all.

- Causes that need different responses are no longer reported identically.
  Signed out, no Claude directory, a macOS Keychain prompt that was denied,
  unreadable credentials and an expired token are now distinguished — signing in
  again does nothing about a denied Keychain, and neither helps if the Claude
  directory setting points somewhere wrong. An expired token also says whether it
  can refresh itself.

- Status badges name the state — Signed out, Blocked, Not found, Expired,
  Rejected, Offline — rather than a single "Unavailable".

## [0.2.4] — 2026-08-20

### Changed

- **The installed app is roughly half the size.** Two things were paying for
  themselves twice over: Electron ships ~220 Chromium locale bundles (~47 MB)
  for a UI that only exists in English, and the macOS build was universal, which
  puts two copies of the Electron framework on disk when a machine can only ever
  execute one. `app.asar` was 6 MB of a 279 MB install, so none of this was the
  app's own code.

  ```
  installed   486 MB -> 233 MB
  download    205 MB ->  94 MB
  ```

- **macOS now has three downloads:** Universal, Apple Silicon and Intel. The
  per-arch builds are about half the size. Universal remains the safe choice and
  the site's default — macOS reports Apple Silicon Macs as "Intel Mac OS X", so
  the right build can't always be detected, and the site only picks one when it
  can prove which it is.

- Source maps are no longer shipped inside the app, and installers use maximum
  compression.

## [0.2.3] — 2026-08-20

### Fixed

- **Live updates no longer stall while you work (macOS).** The transcript watcher
  combined chokidar's `awaitWriteFinish` with a debounce that restarted on every
  event. An active Claude Code session appends a line every ~250ms, so the file
  never went quiet and the timer never expired — the widget delivered **zero**
  updates for the whole session and only caught up on the 2-minute full rescan.
  It now coalesces into a fixed window and always makes progress.
- **Settings no longer freeze the app (macOS 26).** Every config change re-ran the
  full apply path, including `setLoginItemSettings` (a ~9ms privileged call on
  macOS 26), a tray-menu rebuild, a re-assert of every native window flag, and a
  complete usage-snapshot rebuild pushed over IPC. The opacity slider fires
  ~30–60 changes/second while dragging, which saturated the main process and
  beachballed the window. Each step now runs only when its own field changed
  (~11.5ms → ~0.3ms per event).
- Dropped a pointless privileged `setLoginItemSettings` call on every launch — it
  logged `Operation not permitted` on macOS 26 just to set the default off→off.

## [0.2.2] — 2026-06-20

### Changed

- New claudget app icon and branding across the app (window, tray, installers).

## [0.2.1] — 2026-06-20

### Changed

- Renamed the product to **claudget** — installers are now `claudget-<version>-…`.

## [0.2.0] — 2026-06-20

### Added

- **Glassmorphism redesign** — frosted UI with a single coral accent, light/dark/system.
- **Budgets & alerts** — daily and monthly spend limits with native notifications at 80% and 100%.
- **Spend forecast** ("at this rate"), a **plan-pace badge** (on-track / burning-fast), and an **insights** panel (top project, model split, busiest hour).
- **Auto-update** on Windows & Linux (via GitHub Releases).
- Free cross-platform release pipeline (macOS `.dmg`, Windows `Setup.exe`/Portable, Linux `.AppImage`).

### Fixed

- Stays on top across **every macOS Space** and over fullscreen apps (runs as a menu-bar accessory).
- Guard against an IPC send to a disposed renderer frame on reload/close.

[0.3.10]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.10
[0.3.9]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.9
[0.3.8]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.8
[0.3.7]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.7
[0.3.6]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.6
[0.3.5]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.5
[0.3.4]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.4
[0.3.3]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.3
[0.3.2]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.2
[0.3.1]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.1
[0.3.0]: https://github.com/manankapoor23/claudget/releases/tag/v0.3.0
[0.2.5]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.5
[0.2.5.1]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.5.1
[0.2.4]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.4
[0.2.3]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.3
[0.2.2]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.2
[0.2.1]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.1
[0.2.0]: https://github.com/manankapoor23/claudget/releases/tag/v0.2.0
