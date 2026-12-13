-- =========================================================================
-- Copy refresh: plainer, more specific wording — 2026-12-13
-- =========================================================================
--
-- Rewrites some of the site's own text so it reads like a person wrote it
-- and gives recruiters something concrete to check: real employers, real
-- tools, links to projects that back each claim. Nothing is invented; claims
-- that had no evidence on the site were toned down, not dropped.
--
-- Every UPDATE is guarded by the CURRENT text (AND col = '<old text>'), so
-- if you've edited a row since 2026-12-13 it is left alone. Re-running is
-- a no-op. Independent of the new-projects file; run either one first.
-- Run in Supabase Dashboard → SQL editor.
-- =========================================================================


-- ---------- services (the "What I do" cards) ----------
UPDATE public.services SET tagline = 'Reports and dashboards people use.', description = 'I write SQL, build reporting pipelines and design dashboards, both for day-to-day operational reports and for one-off analysis. At Cygnet Pericon this was part of my daily work.'
WHERE title = 'Data Analytics' AND tagline = 'Turning raw data into decisions.' AND description = 'I design dashboards, write optimized queries, and build reporting pipelines that surface the insights driving business decisions. Comfortable in both operational reporting and exploratory analysis.';

-- Was: product recommendations with "measurable lift" — no project on the site shows that yet.
UPDATE public.services SET tagline = 'Putting models to work in real apps.', description = 'I build features on top of AI models: handwriting recognition in my OCR pipeline, AI-written example sentences in ChineseDaily, and on-screen manga translation with vision models in MangaScope. I also work with Claude and ChatGPT every day, and write specs that keep their output consistent.'
WHERE title = 'Artificial Intelligence' AND tagline = 'Smarter systems, personalized outcomes.' AND description = 'I build AI-driven features — product recommendations, automated data processing, and intelligent decision layers — that bring measurable lift to e-commerce and SaaS experiences.';

UPDATE public.services SET tagline = 'Catching bugs before users do.', description = 'I write test cases and automated tests that check the UI, the API and the database, and run them in parallel in CI. I did this for Blibli.com''s e-commerce platform with Java, Selenium, Cucumber and Playwright.'
WHERE title = 'Quality Assurance' AND tagline = 'Shipping with confidence, every release.' AND description = 'I write test cases, build robust automation frameworks, and wire up parallel CI pipelines. Deep experience in UI, API, and database verification for complex e-commerce platforms.';

UPDATE public.services SET tagline = 'Web apps with React and Next.js.', description = 'I build web apps with React, Next.js and TypeScript, backed by FastAPI or Supabase. This site is one of them, along with a Chinese learning app and a workout log.'
WHERE title = 'Web Development' AND tagline = 'Fast, responsive, production-ready.' AND description = 'I build modern web apps with React and Next.js — clean component architectures, smooth UX, and solid performance. From marketing sites to authenticated dashboards and everything between.';

-- Was: "cross-platform mobile apps" — the apps on the site are native Android and desktop.
UPDATE public.services SET tagline = 'Android and desktop apps.', description = 'I build apps that keep data on the device: an Android budgeting app in Kotlin, a Windows toolbox in Tauri and Rust, and a manga translator in Electron.'
WHERE title = 'App Development' AND tagline = 'Native-feeling experiences on any device.' AND description = 'I build cross-platform mobile apps with thoughtful UX and reliable performance — touch-first interactions, offline-friendly flows, and clean API integrations.';

-- No game project on the site yet. Consider hiding this card until there is one.
UPDATE public.services SET tagline = 'A side interest.', description = 'I explore game mechanics and interactive systems in my own time, from gameplay prototypes to level-design experiments.'
WHERE title = 'Game Development' AND tagline = 'Play-first mechanics and interactive systems.' AND description = 'Exploring game mechanics, interactive systems, and engaging loops for players — from gameplay prototyping to level design experiments.';


-- ---------- skills ----------
UPDATE public.skills SET detail = 'Dashboards, SQL queries and reporting'
WHERE title = 'Data Analyst' AND detail = 'Designing dashboards & analyzing key data points';

UPDATE public.skills SET detail = 'OCR models, LLM features, recommendations'
WHERE title = 'Artificial Intelligence' AND detail = 'Models, recommendations, intelligent systems';

-- Shorter, to match the other four; the full story is in Experience.
UPDATE public.skills SET title = '.NET Developer', detail = 'Backend services, APIs and database work in .NET'
WHERE title = 'Dotnet Developer' AND title = 'Dotnet Developer' AND detail = 'Worked as a .NET Developer building and maintaining backend services and APIs, handling database operations, and supporting frontend integration.';


-- ---------- experience ----------
UPDATE public.timeline SET title = '.NET Developer', period = '2026 – Now', detail = 'Junior developer on an insurance registration platform for Taspenlife. I work on both the backend and the UI, and with the client directly to deliver what was agreed.'
WHERE title = 'dotnet Developer' AND title = 'dotnet Developer' AND period = '2026 - Now' AND detail = 'Served as a Junior Developer for a Taspenlife Insurance registration platform, handling backend and UI development and collaborating closely with clients to deliver requirements within scope.';

UPDATE public.timeline SET detail = 'One role covering three jobs: Java services, data analysis and business analysis. I designed the queries and reporting pipelines, alongside product work.'
WHERE title = 'Java Developer · Data Analytics · Business Analyst' AND detail = 'Multi-hat role spanning Java services, analytics work, and business analysis. Designed queries and reporting pipelines alongside product-facing work.';

UPDATE public.timeline SET detail = 'Wrote automated tests in Java with Selenium, Cucumber and Playwright for Blibli''s e-commerce flows. Helped build a Jenkins pipeline that runs them in parallel, and a layer that checks the results in the database.'
WHERE title = 'Software Engineer in Test' AND detail = 'Built robust automation with Selenium, Cucumber, and Playwright (Java). Contributed to a parallel Jenkins pipeline and DB-verification layer for e-commerce flows.';


-- ---------- project card descriptions ----------
UPDATE public.works SET description = 'Collects product listings from several marketplaces so shoppers can compare price, stock and seller reliability side by side.'
WHERE slug = 'multi-platform-product-comparison' AND description = 'Aggregates product listings from multiple marketplaces so shoppers can compare price, stock, and seller reliability side-by-side.';

UPDATE public.works SET description = 'An Oracle PL/SQL pipeline that flags suspicious transactions and produces the XML reports anti-money-laundering regulators require.'
WHERE slug = 'aml-reporting-system' AND description = 'Oracle-backed Anti-Money-Laundering XML reporting pipeline that flags suspicious transactions and generates regulator-ready files.';

-- The card shows the first lines only; the monorepo note moved into the write-up.
UPDATE public.works SET description = 'A Chinese vocabulary app: a Word of the Day with AI-written example sentences and memory tips, your learned words by HSK level, and spaced-repetition review.'
WHERE slug = 'chineseapp' AND description = 'A personal Chinese learning app: one Word of the Day, AI-generated example sentences + mnemonics, an HSK-filterable list of words you''ve learned, and a spaced-repetition flashcard review mode.

Built as a monorepo so the same backend powers the web app today and an Expo mobile app later.';

UPDATE public.works SET description = 'A Windows app that translates manga speech bubbles while you read in the browser. Press a hotkey, draw a box around a bubble, and the translation appears beside it. Nothing to upload.'
WHERE slug = 'mangalens' AND description = 'A Windows desktop app that translates manga speech bubbles while you read in your browser â€” no file uploads. It puts an invisible, click-through overlay over your whole screen. Press a hotkey, the screen freezes, you draw a box around a bubble (like the Snipping Tool), and the translation appears in a side panel docked to the screen edge.

';
