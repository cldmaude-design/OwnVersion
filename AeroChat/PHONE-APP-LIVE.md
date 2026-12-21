# Pictures and the phone app: how to put them on the live server

For Joey (AeroChat's admin). Built and tested in ChrisChat on a local server only: **nothing here was sent to the live server.**
Branch `chrischat/stage-36-requests` in `cldmaude-design/OwnVersion`.

## What it adds
- **Pictures in chat**: in rooms, DMs and groups, shown in the chat (click for full size). Room: 🖼 button, Ctrl+V or drop.
  DMs: a PNG, JPEG, GIF or WebP up to 10 MB sent with 📎, drop or Ctrl+V goes as a picture; other files stay files.
- **Phone app**: Android and iPhone install the chat from the browser (no app store). On phones the classic layout shows
  one panel at a time (Rooms & Pet, Chat, Friends) with a tab bar; windows open full screen. Desktop is unchanged,
  and the desktop app (Electron) never uses any of it.
- A What's new note, `picphone-1`, at the top of `whatsnew.js`.

## Files
| File | What |
|---|---|
| `server.js` | `POST /pic`, `GET /pic/<id>`, picture clean-up; `GET /manifest.webmanifest`, `GET /sw.js`; serves `phone.css`, `phone.js` |
| `public/index.html` | picture sending and showing; app tags in `<head>`; CSP `worker-src 'self' blob:` (was `blob:`); loads phone.css/js |
| `public/phone.css`, `public/phone.js` | the phone layout, tab bar, install hint |
| `public/sw.js` | service worker: needed to install; keeps nothing offline, only shows "can't reach the chat" when offline |
| `public/art/app-180.png`, `app-192.png`, `app-512.png`, `app-mask-512.png` | the home-screen icons (the desktop app's orb on sky blue) |
| `whatsnew.js` | the `picphone-1` note |
| `tests/pic-test.js`, `tests/ui-pic-test.js`, `tests/ui-phone-test.js`, `tests/run.js` | tests (in NODE and UI_OTHER) |

## Steps
1. **Merge.** These commits sit on top of stage 36 (`req36-1`), which isn't live yet either. Merging the branch brings both.
   For just this work, cherry-pick `f298eaf 11b1c0f c00b3e4` and the commit that added this file; in a conflict
   on `STAGE-36-REQUESTS.md` or `whatsnew.js`, keep both sides.
2. **Set the note's time.** In `whatsnew.js`, set `picphone-1`'s `at` to the time you send it.
   You may want to add the chat's link to its second point, so phone users know what to open.
3. **Test.** `node tests/run.js node` (needs `pic-test` to pass), and the screen tests `ui-pic-test`, `ui-phone-test`,
   `ui-chat-test`, `ui-dm-test`, `ui-layout-test`.
   Known: `server-test` already failed before this work ("both land in Lobby", line 64); it fails the same way without it.
4. **Send.** `node tools/sync.js server` (server.js changed, so it restarts the chat for a few seconds and backs up the
   data first). sync.js already picks up the new page files and the PNGs in `public/art`.
   **No settings to change**: the live server is already HTTPS through Funnel, which is all an installable app needs.
   The app's name is `AEROCHAT_APP_NAME`, default `AeroChat`; leave it unset.
5. **Check after.**
   - `https://<live link>/manifest.webmanifest` shows `"name":"AeroChat"`, and `/sw.js` loads.
   - Send a picture in a room and in a DM from the desktop app; it shows in the chat.
   - On a phone, open the live link in Chrome (Android) or Safari (iPhone), sign in, and install it (Android:
     Install; iPhone: Share, then Add to Home Screen). It opens full screen with the tab bar along the bottom.

## Good to know
- **Disk**: pictures go in `<data>/pics/` (one file each) with the index in `<data>/pics.json`, both made on first use.
  Up to 10 MB a picture, 10 a minute, 300 MB per person (their oldest go first). A picture is deleted with its message,
  and when its room is cleared or closed, or its group is deleted. Check that the droplet has room, and whether your
  backups should include `pics/`.
- **Who can see a picture**: only people who can read that room or chat (a private room: only people in it; DMs and groups:
  only members), plus the sender and the admin. The server checks the file's first bytes, so only real pictures get
  through, and serves them with `nosniff` and a sandbox CSP.
- **Rollback**: `app.prev` as usual. The old code shows pictures already sent as a blank message; they show again once this update is sent again.
- **Older pages**: a page opened before the update has no picture buttons (a picture dropped in a DM goes as a normal file) and shows other people's pictures as blank lines. Reloading fixes it.
- **Not on phones yet**: Star Colonies, the galaxy and voice aren't laid out for phones. A DM that arrives on a phone
  opens over the screen (✕ goes back). No push notifications while the app is closed.
