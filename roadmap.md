# Roadmap

Decisions: keep current design; Android APK = the existing Expo app (not a website shell); project is linked to GitHub.

- [ ] Connect the Aria Supabase project — waits on the user (blocks items below)
- [ ] Telegram-only sign-in via /dashboard link, "link expired" screen (web + mobile app)
- [ ] Real data on all screens, honest empty states, no demo data
- [ ] Full manual actions (create/edit/archive/delete, confirm/reject pending), backend rules, audit_events with source
- [ ] APK build of the Expo app via GitHub Actions → Releases, in-app update prompt
- [ ] EXE (Electron shell of the published site, electron-updater) via GitHub Actions → Releases — waits on signing answer and published URL
- [ ] Change only the /dashboard link address in aria-telegram myself via the connected Supabase (user approved; touch nothing else in the bot) — waits on the Supabase connection
