# ARIA

- The phone app lives in `expo/` (Expo Router + NativeWind); it is a dashboard only, never a chat: Telegram stays the one place to talk to Aria.
- The app is dark in both appearances; colors come from `expo/global.css` and its mirror `expo/lib/theme.ts`, text from `components/aria/T` (Onest, weight chosen as a face).
- Screens read data only through `expo/lib/store.ts`, so swapping the sample data for the backend API touches one module.
