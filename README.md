# Japanese Tutor for iPhone

A kana-first Japanese study app: hiragana and katakana with no romaji, 12 beginner grammar lessons,
spaced-repetition sentence reviews, daily listening and a diary. Everything runs on the phone.

- `www/` — the app itself (HTML/JS). `content.js` holds the course, `engine.js` the study logic.
- `ios/` — the Xcode project (Capacitor 9).
- `codemagic.yaml` — cloud build that signs the app and uploads it to App Store Connect.
- `docs/` — support and privacy pages (served with GitHub Pages).
- `store/` — App Store listing text and screenshots.
- `APP_STORE_GUIDE.md` — step-by-step publishing instructions.

Try it in a browser: open `www/index.html` through any local web server.
