-- =========================================================================
-- New app projects + the "app" page layout — 2026-12-13
-- =========================================================================
--
-- Adds four things:
--   1. works: three new columns for the landing-page style project page
--      (components/project/AppHero.tsx + AppFeatures.tsx):
--        layout      'repo' (default, the GitHub-style page) or 'app'
--        hero_image  the floating device render at the top of an app page
--        features    3–4 "What it does" tiles: [{icon, title, body}]
--   2. categories: 'apps' — "Apps & Tools", icon FaMobileAlt, soft blue
--      #5a9de8 (already in the night-sky palette, see 2026-07-02).
--   3. works: six new projects (B-Track, DeskTool, WorkoutTracker,
--      Flexscrape, Learning Studio, Document OCR Pipeline), and the app
--      layout + images + write-ups for the two existing ones (ChineseApp,
--      MangaLens). Those two also take their apps' own names (ChineseDaily,
--      MangaScope), move to Apps & Tools, drop their GitHub links (private
--      repos) and gain a tech tag for the AI service they use. ChineseApp's
--      tech list also gets its typo fixed ('Supbase' -> 'Supabase').
--   4. project_images: three gallery images per project.
--
-- ── ORDER MATTERS: frontend AND api first, then this file ────────────────
--   The rows point at images in public/images/projects/<slug>/ and at
--   icons that lib/icons.ts only knows on branch feature/blender-visuals.
--   The API also needs the new ProjectDetail fields (api/schemas.py) to
--   pass layout/hero_image/features through. Run this AFTER that branch is
--   merged and BOTH the site (Vercel) and the API (Render) have deployed —
--   earlier, the live site shows cards with broken images.
--
-- ── Facts vs. voice ──────────────────────────────────────────────────────
--   Every write-up sticks to facts from the project's own README / PRD /
--   status notes. None of them say why you built it or what you'd do
--   differently — add those in your own words (docs/WRITING-PROJECTS.md).
--   Edit any of it later in the Table Editor; the site updates in ~60 s.
--
-- ── Private repos ────────────────────────────────────────────────────────
--   Only workout-tracker is a public repo, so it's the only new project
--   with a GitHub link. The other five have github = NULL, and the app
--   page shows "Source is private" instead of a dead link.
--
-- Idempotent: IF NOT EXISTS / ON CONFLICT / NOT EXISTS guards make a
-- re-run a no-op, and the UPDATEs only fill columns that are still empty.
-- Run in Supabase Dashboard → SQL editor.
-- =========================================================================


-- ---------- 1. columns for the app layout ----------
ALTER TABLE public.works ADD COLUMN IF NOT EXISTS layout text NOT NULL DEFAULT 'repo';
ALTER TABLE public.works ADD COLUMN IF NOT EXISTS hero_image text;
ALTER TABLE public.works ADD COLUMN IF NOT EXISTS features jsonb;

-- A CHECK rather than a lookup table: there are two layouts and adding a
-- third means new frontend code anyway. Wrapped in DO so a re-run skips it.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'works_layout_check') THEN
    ALTER TABLE public.works
      ADD CONSTRAINT works_layout_check CHECK (layout IN ('repo', 'app'));
  END IF;
END $$;


-- ---------- 2. category ----------
INSERT INTO public.categories (id, label, color, icon, sort_order) VALUES
  ('apps', 'Apps & Tools', '#5a9de8', 'FaMobileAlt', 7)
ON CONFLICT (id) DO NOTHING;


-- ---------- 3a. new works ----------
-- Dollar-quoting ($md$ … $md$) for body_md so apostrophes need no escaping.
INSERT INTO public.works
  (slug, title, description, category, tech, year, image, href, github, featured,
   body_md, role, timeframe, outcome, layout, hero_image, features)
VALUES
(
  'btrack',
  'B-Track',
  'An Android budgeting app that reads the payment notifications from your banking and e-wallet apps and turns them into a spending dashboard. Everything stays on the phone: no account, no server, no internet permission.',
  'apps',
  ARRAY['Kotlin', 'Jetpack Compose', 'Room', 'SQLCipher', 'Android Keystore'],
  2026,
  '/images/projects/btrack/cover.webp',
  NULL,
  NULL,
  false,
  $md$## What it is

Each banking or e-wallet app only shows its own transactions. B-Track builds one list from the payment notifications those apps already send, so spending across GoPay, OVO, DANA and bank apps like BCA shows up in one place. You can add a note to any transaction to record what it was really for.

## What I built

- **Notification capture.** An Android `NotificationListenerService` reads alerts only from the apps you switch on. It removes one-time codes and drops duplicates.
- **Encrypted local storage.** Room on top of SQLCipher. The database key is kept in the Android Keystore.
- **Screens.** A dashboard with a date filter and a money-in/money-out ring chart, a view per app, monthly and yearly insights, transaction details with an editable note, and settings.
- **A theme engine.** Four palettes plus layout and style options, switched live.

## Decisions

- **Android only.** Reading other apps' notifications needs Android's `NotificationListenerService`. iOS has no equivalent, so this design can't exist there.
- **Native Kotlin, not a cross-platform framework.** Notification access is a native API either way, so a cross-platform layer would only add a bridge and more third-party code. Native also gives first-class SQLCipher, Keystore and a clean build with no internet access.
- **No internet permission.** The app cannot send data anywhere. Backups are switched off as well.

## Status

The app builds and runs on Android 8.0 and up, with a year of generated demo data so every screen has something to show. Notification capture works; turning a notification into a transaction still uses a placeholder parser, and the real per-bank parser is the next step.

The screenshots come from the HTML design mockup the Compose UI was built from. The mockup still shows an app-lock feature that was later dropped.
$md$,
  'Solo build',
  'Jul–Sep 2026',
  'Fully offline: the app has no internet permission at all',
  'app',
  '/images/projects/btrack/hero.webp',
  '[{"icon": "FaBell", "title": "Reads payment notifications", "body": "Picks up transaction alerts from the banking and e-wallet apps you switch on. One-time codes are removed and duplicates dropped."}, {"icon": "FaLock", "title": "Encrypted on the phone", "body": "Data is kept in an SQLCipher database, and its key is held by the Android Keystore. No account, no sync."}, {"icon": "FaChartPie", "title": "Dashboard and insights", "body": "Money in and out for any period, a view per app, and monthly and yearly spending charts."}, {"icon": "FaPalette", "title": "Four themes", "body": "Four colour palettes plus layout and style options, all switched live in Settings."}]'::jsonb
),
(
  'desktool',
  'DeskTool',
  'A small Windows utility that sits on the screen as a floating bubble. One click opens clipboard history, a JSON formatter, text tools, copy-text-from-screen, a colour picker and notes.',
  'apps',
  ARRAY['Tauri 2', 'Rust', 'React', 'TypeScript', 'SQLite (encrypted)'],
  2026,
  '/images/projects/desktool/cover.webp',
  NULL,
  NULL,
  false,
  $md$## The problem

Small jobs, like finding something copied an hour ago, formatting a JSON blob or picking a colour, each meant opening another tab or app. The clipboard history built into Windows is limited and is lost on restart.

## What I built

A Tauri 2 app (Rust backend, React front end) that lives as a draggable bubble at the edge of the screen. A click or a hotkey opens a panel with:

- **Clipboard:** history with search, pins and filters, kept in an encrypted SQLite database with full-text search.
- **Text:** a JSON formatter and other text tools.
- **Screen:** copy text from the screen (OCR), a colour picker and a pixel ruler.
- **Workflow:** notes and checklists that open as sticky-note windows, and a quick launcher.
- **Shortcuts:** every hotkey on one page.

## Decisions

- **Tauri instead of Electron**, to keep the installer small and the memory use low, while still writing the UI in React.
- **Event-driven, no polling.** The only timer is a 60-second idle countdown. Full-screen apps are detected with a Windows event, not a loop.
- **Unload what isn't in use.** The panel is destroyed after 5 minutes unused to free its WebView memory, and the OCR, colour-picker and ruler windows only exist while they're open.
- **Encrypted at rest.** The startup password is turned into a key with Argon2id, and that key unlocks the database key.

## Status

The MVP is done. Its exit check in the product spec (a week of daily use, no lost items, idle memory under 60 MB) is marked as met. Windows 10 and 11 only.
$md$,
  'Solo build',
  'Oct–Dec 2026',
  'MVP in daily use, idling under 60 MB of memory',
  'app',
  '/images/projects/desktool/hero.webp',
  '[{"icon": "FaClipboardList", "title": "Clipboard history that lasts", "body": "Everything you copy is saved, searchable and pinnable, and it survives a restart."}, {"icon": "FaCode", "title": "Text tools", "body": "Format and check JSON and clean up text without opening a browser tab."}, {"icon": "FaCrosshairs", "title": "Screen tools", "body": "Copy text out of anything on screen (OCR), pick a colour, or measure in pixels."}, {"icon": "FaBolt", "title": "Light by design", "body": "Panel opens in under 150 ms, idles under 60 MB, never polls in the background, and works offline."}]'::jsonb
),
(
  'workout-tracker',
  'WorkoutTracker',
  'A mobile-first log for workouts and meals, with a read-only page for a coach. Version 1 is a static site on GitHub Pages that saves every entry to a Google Sheet.',
  'apps',
  ARRAY['JavaScript', 'HTML & CSS', 'Google Apps Script', 'Google Sheets', 'GitHub Pages'],
  2026,
  '/images/projects/workout-tracker/cover.webp',
  'https://Grey0123.github.io/workout-tracker/',
  'https://github.com/Grey0123/workout-tracker',
  false,
  $md$## What it is

Two pages share one log. `index.html` is the athlete's side: a calendar where each day holds workouts (weight and reps for every set) and meals with photos, plus a dashboard and progress charts. `coach.html` is for a coach or personal trainer: the same data, read-only.

## How it works

- Plain HTML, CSS and JavaScript, hosted for free on GitHub Pages.
- Every entry is saved through a small Google Apps Script web app into a Google Sheet, with one tab for workouts and one for meals.
- Both pages are built for a phone browser first.
- When per-set logging and editing were added, a one-time migration script added the new columns to existing sheets without losing any data.

## Decisions

- **A Google Sheet as the database.** It's free, and the data stays easy to read and fix by hand.
- **A read-only page instead of accounts.** The coach opens a link that shows everything and can't change anything.

## Status

v1 is live (link above). v2 is in progress: a Next.js and Supabase version, wrapped as an Android app with Capacitor.
$md$,
  'Solo build',
  'Jul–Nov 2026',
  'Live on GitHub Pages at no hosting cost',
  'app',
  '/images/projects/workout-tracker/hero.webp',
  '[{"icon": "FaCalendarAlt", "title": "Calendar first", "body": "Tap a day to log exercises with the weight and reps of every set, and meals with photos. Anything can be edited or deleted."}, {"icon": "FaUserFriends", "title": "A page for the coach", "body": "A separate read-only page with the dashboard, history filtered by date, and the calendar. It can''t change anything."}, {"icon": "FaChartLine", "title": "Progress charts", "body": "Pick an exercise and see how the weight has moved over time, next to weekly totals."}, {"icon": "FaLayerGroup", "title": "Free to run", "body": "A static site plus a Google Apps Script backend, so hosting costs nothing. A v2 with Next.js, Supabase and an Android app is in progress."}]'::jsonb
),
(
  'flexscrape',
  'Flexscrape',
  'A desktop web-scraping tool. Give it a URL and the fields you want, check the rows in a live preview, then run and export. Adding a new site is a config change, not code.',
  'automation',
  ARRAY['Python', 'FastAPI', 'React', 'Vite', 'SQLite', 'Patchright', 'pywebview'],
  2026,
  '/images/projects/flexscrape/cover.webp',
  NULL,
  NULL,
  false,
  $md$## What it is

A general-purpose scraper with a desktop UI. It opens as one native window (pywebview) with a FastAPI engine running inside the same process, so it runs on your own machine and there's no server to host.

## How it's built

- **Two fetch tiers.** Tier 1 uses `curl_cffi`, which sends requests with a real browser's TLS fingerprint. Only when a page needs JavaScript does it move up to Tier 2, a headless browser (Patchright, a patched Playwright).
- **Extraction** with `parsel` for XPath and CSS, plus JSON-LD and regex.
- **Storage** in one SQLite file through SQLModel: configs, runs, snapshots and page logs.
- **Front end** in React and Vite, with Build, Results, Runs, Saved, Live and Changes tabs.

## Decisions

- **One engine, many configs.** Site-specific logic lives only in config, so adding a site never touches the engine.
- **Start cheap, escalate when needed.** The plain HTTP fetch is tried first; the browser starts only for pages that need it.
- **A clear scope.** Public pages with light to moderate bot protection. Pages behind a login and heavily protected sites (LinkedIn, X, DataDome and similar) are out of scope on purpose.
- **Free by default.** Paid scraping APIs and proxies are optional and stay off unless set in `.env`.

## In the screenshots

A real run against books.toscrape.com, a public sandbox site made for practising scraping.
$md$,
  'Solo build',
  'Jun–Aug 2026',
  'New sites are added with a config file, not new code',
  'app',
  '/images/projects/flexscrape/hero.webp',
  '[{"icon": "FaSlidersH", "title": "Config, not code", "body": "Each site is a config of selectors (XPath, CSS, JSON-LD or regex). The engine does the fetching, extraction, storage and logging."}, {"icon": "FaEye", "title": "Live preview", "body": "The Live tab shows the page like a small browser. Click an element to build its selector, and test each field before saving."}, {"icon": "FaShieldAlt", "title": "Polite by default", "body": "Respects robots.txt, spaces out requests to each site, and backs off after a block. Public pages only, no logins."}, {"icon": "FaHeartbeat", "title": "Runs and exports", "body": "Run history, changes between runs, and export to CSV, JSON or Excel."}]'::jsonb
),
(
  'learning-studio',
  'Learning Studio',
  'A small library of interactive explainers on networking and security, like the TCP and TLS handshakes, that you step through one stage at a time. I wrote the brief every page follows; the pages are built with an AI assistant.',
  'web',
  ARRAY['HTML', 'JavaScript', 'SVG', 'Claude (AI-assisted)'],
  2026,
  '/images/projects/learning-studio/cover.webp',
  NULL,
  NULL,
  false,
  $md$## What it is

A personal reference library. Each page teaches one mechanism, like the TCP three-way handshake, the TLS handshake, certificate chains or public-key cryptography, as an animated diagram you step through.

## How it's made

I wrote a brief (`learning-studio-instructions.md`) that every explainer has to follow:

- **Check the scope first.** If a topic is too broad, suggest a short learning path instead of one vague page.
- **A fixed structure.** What it solves, a plain-language analogy, the animated walkthrough with one idea per step, common mistakes, a short glossary, a few self-check questions, and links to related topics.
- **Accuracy.** Real protocol, component and command names.
- **Keep the library in sync.** Each new page is filed by field and added to the index.

The pages themselves are generated with Claude following that brief.

## The library so far

| Field | Explainers |
| --- | --- |
| Networking | TCP three-way handshake, TLS handshake |
| Security | Public-key cryptography, Certificate chains |
| Web | HTTP and HTTPS |
| DevOps | TLS termination |
$md$,
  'Brief and structure by me; pages built with Claude',
  'Aug 2026',
  '6 explainers across networking, security, web and DevOps',
  'app',
  '/images/projects/learning-studio/hero.webp',
  '[{"icon": "FaPlay", "title": "Step through it", "body": "Each explainer is an animated diagram with Back, Next and Play, a step scrubber and keyboard controls, so you set the pace."}, {"icon": "FaLightbulb", "title": "Why before how", "body": "Every page starts with the problem the mechanism solves and a plain-language picture of it, before any of the steps."}, {"icon": "FaExclamationTriangle", "title": "Common mistakes", "body": "Each topic lists the misconceptions and version differences that catch people out."}, {"icon": "FaBook", "title": "An offline library", "body": "Self-contained HTML pages, grouped by field on one library page with a filter. No build step and no server."}]'::jsonb
),
(
  'ocr-pipeline',
  'Document OCR Pipeline',
  'A command-line tool that turns scanned pages, photos and PDFs into plain text. Printed text goes through Tesseract; handwriting goes through a cascade of trained models.',
  'ai',
  ARRAY['Python', 'Tesseract', 'TensorFlow / Keras', 'OpenCV', 'PyMuPDF'],
  2026,
  '/images/projects/ocr-pipeline/cover.webp',
  NULL,
  NULL,
  false,
  $md$## What it is

A page → line → word → text pipeline for scanned and handwritten documents. It started as a coursework prototype and is being reworked into a tool that takes any PDF and returns clean text.

## How it works

1. **PDF or image in.** If a PDF has a text layer, that text is used as is. If not, its pages are turned into images.
2. **Printed text** goes through Tesseract (Indonesian and English), with optional layout-preserving output and a confidence score per word.
3. **Handwriting** goes through a confidence cascade: Tesseract first, then a CRNN word recogniser, then an EMNIST character classifier. Splitting a page into lines and lines into words is done by two U-Net models.

```bash
python -m OCR data/samples/test_image.jpg --mode ocr --lang eng --show-confidence
```

## Where it stands

| Part | State |
| --- | --- |
| Tesseract on printed text, images and PDFs | Working; the default engine |
| EMNIST character classifier | 93% on the EMNIST test split; the best handwriting recogniser so far |
| CRNN word recogniser | Runs, but trained on synthetic data, so it's weak on real handwriting |

## Next

Retrain the CRNN on real handwriting. Until then, `--engine hybrid --skip-crnn` sends handwriting straight from Tesseract to the character classifier.
$md$,
  NULL,
  NULL,
  'Handwritten-character model: 93% on the EMNIST test set',
  'app',
  '/images/projects/ocr-pipeline/hero.webp',
  '[{"icon": "FaFilePdf", "title": "PDF or image in", "body": "PDFs with a text layer are read directly. Scanned PDFs and images are turned into page images and run through OCR."}, {"icon": "FaLanguage", "title": "Tesseract by default", "body": "Indonesian and English together, output that keeps the page layout, and a confidence score for every word."}, {"icon": "FaBrain", "title": "Handwriting cascade", "body": "Words Tesseract isn''t sure about go to a CRNN and then a character classifier, which scores 93% on the EMNIST test set."}, {"icon": "FaTerminal", "title": "One command", "body": "Everything runs through one CLI, with options for mode, language, engine and layout."}]'::jsonb
)
ON CONFLICT (slug) DO NOTHING;


-- ---------- 3b. existing works: app layout, images, write-ups ----------
-- COALESCE keeps anything you've already typed into these columns.
UPDATE public.works SET
  image      = COALESCE(image, '/images/projects/chineseapp/cover.webp'),
  hero_image = COALESCE(hero_image, '/images/projects/chineseapp/hero.webp'),
  layout     = 'app',
  features   = COALESCE(features, '[{"icon": "FaCalendarDay", "title": "Word of the Day", "body": "One word a day from your chosen HSK level, with pinyin, meaning and a Mark as Learned button."}, {"icon": "FaMagic", "title": "AI examples, made once", "body": "Google Gemini writes an example sentence, a memory tip and three related words. Each word''s content is generated once, then cached."}, {"icon": "FaSyncAlt", "title": "Review and quiz", "body": "Flashcards with spaced repetition, a 10-question quiz, a daily streak and a weekly recap."}, {"icon": "FaListUl", "title": "Lists and progress", "body": "Learned words by HSK level with progress bars, custom word lists, and search across about 125,000 dictionary words."}]'::jsonb),
  tech       = array_replace(tech, 'Supbase', 'Supabase'),
  role       = COALESCE(role, 'Solo build'),
  timeframe  = COALESCE(timeframe, NULL),
  outcome    = COALESCE(outcome, 'Web app done in 14 steps; mobile app scaffolded'),
  body_md    = COALESCE(body_md, $md$## What it is

A personal app for learning Chinese vocabulary, built in 14 steps. The web app is done and a mobile app is scaffolded.

## How it's built

- **A monorepo:** a Next.js 14 front end, a FastAPI backend, and Supabase for the database and sign-in, with row-level security. The same API is meant to serve both the web app and an Expo mobile app.
- **Dictionary:** CC-CEDICT, imported once and tagged by HSK level, about 125,000 words.
- **AI content:** Google Gemini by default, switchable to Groq or Claude with one environment variable. Content is generated the first time a word appears and then cached, so each word costs one call.

## What it does

- Word of the Day, from your preferred HSK level
- AI example sentence, memory tip and related words
- Learned words by HSK level, with progress bars
- Flashcard review with spaced repetition, and a 10-question quiz
- Daily streak and weekly recap
- Custom word lists and a dictionary browser

## Status

The web app works end to end. The Expo app has Today, Learned, Review and Quiz screens running against the same API.
$md$)
WHERE slug = 'chineseapp';

UPDATE public.works SET
  image      = COALESCE(image, '/images/projects/mangalens/cover.webp'),
  hero_image = COALESCE(hero_image, '/images/projects/mangalens/hero.webp'),
  layout     = 'app',
  features   = COALESCE(features, '[{"icon": "FaCrop", "title": "Snip a bubble", "body": "The screen freezes, you draw a box like the Snipping Tool, and the translation streams into a card as the model writes it."}, {"icon": "FaLayerGroup", "title": "Translate a whole page", "body": "Box every bubble in reading order and send them in one request, so names and tone stay consistent."}, {"icon": "FaBook", "title": "Per-manga glossaries", "body": "Save how a name or term should be translated, and it''s used on every page of that manga."}, {"icon": "FaUserSecret", "title": "Your choice of model", "body": "Free Gemini or Groq vision models, or any OpenAI-compatible API, including local models through Ollama or LM Studio."}]'::jsonb),
  role       = COALESCE(role, 'Solo build'),
  timeframe  = COALESCE(timeframe, 'Jun–Oct 2026'),
  outcome    = COALESCE(outcome, 'v0.2.0, packaged as a Windows installer'),
  body_md    = COALESCE(body_md, $md$## What it is

An invisible, click-through layer over the whole screen. A hotkey freezes the screen and turns the cursor into a crosshair; you box a speech bubble and get its translation. It works with any manga you're reading in the browser, with nothing to download or upload.

## How it's built

- **Electron, React and Vite**, packaged with electron-builder as an installer and a portable `.exe`.
- **Capture:** a full-screen, transparent, always-on-top window that ignores clicks until the hotkey. The screenshot is taken at the screen's real resolution and cropped with DPI scaling in mind, so boxes line up on scaled displays.
- **Translation** sits behind one `translate()` function with several backends: Gemini, Groq, and any OpenAI-compatible API (OpenRouter, Ollama, LM Studio).
- **Auto-detect** (v2.5): offline bubble detection draws the boxes for you in batch mode.

## Decisions

- **One request per page in batch mode.** The model sees the whole page as one conversation, which keeps names, pronouns and honorifics consistent. A page also uses one call of a free daily quota instead of one per bubble.
- **Cancel means cancel.** Press Esc while a translation is running and a late reply is thrown away, instead of being pinned over the page you've moved on to.

## Status

Version 0.2.0. v1 was built in seven phases; v1.5, v2 and v2.5 added streaming replies, batch mode, glossaries and auto-detection. Automated checks run with `npm run verify`; the overlay, hotkeys and DPI handling are tested by hand on Windows.
$md$)
WHERE slug = 'mangalens';


-- ---------- 3c. names, category, links and tags for the two existing apps ----------
-- Your choices from 2026-12-13. Each line is guarded, so it skips a row you
-- have already changed by hand, and a re-run is a no-op.
UPDATE public.works SET title = 'ChineseDaily' WHERE slug = 'chineseapp' AND title = 'ChineseApp';
UPDATE public.works SET title = 'MangaScope' WHERE slug = 'mangalens' AND title = 'MangaLens';
UPDATE public.works SET category = 'apps' WHERE slug IN ('chineseapp', 'mangalens') AND category = 'data';
-- Private repos: the app page shows "Source is private" instead of a dead link.
UPDATE public.works SET github = NULL WHERE slug IN ('chineseapp', 'mangalens');
UPDATE public.works SET tech = array_append(tech, 'Google Gemini') WHERE slug = 'chineseapp' AND NOT ('Google Gemini' = ANY(tech));
UPDATE public.works SET tech = array_append(tech, 'Gemini / Groq APIs') WHERE slug = 'mangalens' AND NOT ('Gemini / Groq APIs' = ANY(tech));


-- ---------- 4. gallery ----------
-- Joined on slug, so no UUIDs to copy. NOT EXISTS makes a re-run a no-op.
INSERT INTO public.project_images (work_id, image_path, alt, caption, sort_order)
SELECT w.id, v.image_path, v.alt, v.caption, v.sort_order
FROM public.works w
JOIN (VALUES
  ('btrack', '/images/projects/btrack/screens.webp',
   'Three B-Track screens: monthly insights with a deposit vs withdrawal chart, the dashboard with net balance and recent transactions, and the first-run setup screen',
   'Insights, dashboard and first-run setup (design mockup)', 0),
  ('btrack', '/images/projects/btrack/themes.webp',
   'The B-Track dashboard shown four times, in its neon green, magenta, amber and electric blue themes',
   'One dashboard, four palettes', 1),
  ('btrack', '/images/projects/btrack/dashboard-detail.webp',
   'Close-up of the B-Track dashboard: a month/year/custom period switch and a ring chart of deposits and withdrawals around the month''s net balance in Indonesian rupiah',
   'Dashboard close-up', 2),
  ('desktool', '/images/projects/desktool/desktop.webp',
   'DeskTool''s panel open on a Windows desktop beside its floating bubble icon, showing the clipboard history',
   'The panel opens from a bubble at the screen edge (demo clips)', 0),
  ('desktool', '/images/projects/desktool/clipboard-text.webp',
   'Two DeskTool panels side by side: clipboard history with pinned and recent items, and the text tools formatting a JSON snippet',
   'Clipboard history and text tools', 1),
  ('desktool', '/images/projects/desktool/screen-workflow.webp',
   'Two DeskTool panels side by side: the screen tools (copy text from the screen, colour picker, pixel ruler) and a list of notes, some with checklists',
   'Screen tools, and notes with checklists', 2),
  ('workout-tracker', '/images/projects/workout-tracker/athlete.webp',
   'Three phone screens of WorkoutTracker: today''s summary with weekly totals, a month calendar of logged sessions, and a progress chart for one lift',
   'Home, calendar and progress, on a phone (demo data)', 0),
  ('workout-tracker', '/images/projects/workout-tracker/coach.webp',
   'Three phone screens of the coach view, which reads the same log: overview, session history and calendar',
   'The coach view of the same log', 1),
  ('workout-tracker', '/images/projects/workout-tracker/desktop.webp',
   'WorkoutTracker on a laptop-width browser: today''s date with a Log Today button, four weekly totals and a list of recent sessions',
   'The same site at laptop width', 2),
  ('flexscrape', '/images/projects/flexscrape/build.webp',
   'FlexScrap''s Build tab: a scrape config on the left with a repeating list and its fields, and a live preview of the extracted rows on the right',
   'Build a config and preview the rows live', 0),
  ('flexscrape', '/images/projects/flexscrape/results.webp',
   'FlexScrap''s Results tab: a finished run with row counts and a table of scraped books with title, price, rating and availability',
   'Results of a run against a scraping sandbox site', 1),
  ('flexscrape', '/images/projects/flexscrape/runs.webp',
   'FlexScrap''s Runs tab listing past runs with their status, row count and duration',
   'Run history', 2),
  ('learning-studio', '/images/projects/learning-studio/tcp-handshake.webp',
   'The TCP handshake explainer on step 4: client and server timelines with the SYN-ACK packet in flight and a note explaining the step',
   'TCP three-way handshake, stepped through', 0),
  ('learning-studio', '/images/projects/learning-studio/public-key.webp',
   'The public-key cryptography explainer: a clock-arithmetic dial and a table of powers used to show why the operation is easy one way and hard to undo',
   'Public-key cryptography, built up from clock arithmetic', 1),
  ('learning-studio', '/images/projects/learning-studio/library.webp',
   'The Learning Studio library page listing the explainers by topic, each with a short summary',
   'The library of explainers', 2),
  ('ocr-pipeline', '/images/projects/ocr-pipeline/before-after.webp',
   'A scanned page of printed English text next to a terminal showing the command and the text the pipeline extracted from it',
   'A scanned page in, plain text out', 0),
  ('ocr-pipeline', '/images/projects/ocr-pipeline/confidence.webp',
   'The same page next to the terminal output with per-word confidence scores, coloured by score',
   'With --show-confidence: a score for every word', 1),
  ('ocr-pipeline', '/images/projects/ocr-pipeline/confidence-detail.webp',
   'Close-up of the terminal output: words from the page each followed by a confidence score between 0 and 1',
   'Close-up of the per-word scores', 2),
  ('chineseapp', '/images/projects/chineseapp/word-of-the-day.webp',
   'ChineseDaily''s Today page: the word 机会 (jī huì, opportunity) as the Word of the Day, with an example sentence, a memory tip and related words',
   'Word of the Day, with an example and a memory tip (demo data)', 0),
  ('chineseapp', '/images/projects/chineseapp/review.webp',
   'The review screen showing a flashcard with the characters 环境 and a Show answer button',
   'Spaced-repetition review', 1),
  ('chineseapp', '/images/projects/chineseapp/recap.webp',
   'The weekly recap: words learned, reviews, streak change and a bar chart of words learned per day',
   'Weekly recap', 2),
  ('mangalens', '/images/projects/mangalens/batch.webp',
   'A test manga page with English translations placed over every speech bubble by a batch run',
   'Batch: a whole page translated in place', 0),
  ('mangalens', '/images/projects/mangalens/snip.webp',
   'A Japanese manga test page with one speech bubble snipped and its translation shown in a small floating card',
   'Snip one bubble, get its translation', 1),
  ('mangalens', '/images/projects/mangalens/glossary.webp',
   'Close-up of the translation card: the snipped bubble, the original Japanese line, its English translation, and buttons for Glossary, Copy and Next capture',
   'The translation card, close up', 2)
) AS v(slug, image_path, alt, caption, sort_order) ON v.slug = w.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_images p
  WHERE p.work_id = w.id AND p.image_path = v.image_path
);

