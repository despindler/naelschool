# Lernhaus project notes

## 2026-12-17 · First French listening unit

**Goal.** Deliver a self-contained FTP folder, separate database setup and a working listening exercise based on the supplied vocabulary photos.

Transcribed 40 core entries and 12 plus entries across the three learning goals. Added the teacher's example and 14 more structured prompts. Each task has an answer key that feeds the French script, bilingual review and placement rules. The exercise accepts both sides for *à côté de*. Added a short listening quiz and a drawing mode with self-comparison. Speech is synthesized ahead of time. The default site requires no LLM credentials or database writes.

**Verification.** Imported schema and seed in an isolated local MySQL instance, reimported the seed and compared the result through PDO with the bundled unit. Checked PHP and JS syntax, content and audio coverage, generated SQL parity, target reachability, both valid sides and wrong-answer rules. Reviewed all 67 clips. Tested in Chrome, including small viewport previews, feedback and correction, sketching and quiz retry. Run instructions and the checks are in README.md.

**Scope.** The current study round resets on reload. Scores are for personal practice. Freehand drawings are compared visually. The app has no accounts, storage of personal data or automatic handwriting assessment. Production FTP deployment and a physical printer were outside this work package.

## 2026-12-17 · Adaptive practice and optional OpenAI support

**Goal.** Support the FTP deployment with a server-side environment file, varied listening rounds, skill-specific review and optional sketch feedback.

Replaced the PHP settings template with site/.env.example. Added Apache restrictions and a local router. Supplied 185 new MP3s for 200 valid combinations, adaptive first-attempt review, location checks and optional GPT-6 Luna planning and image recognition. The latter sends only a confirmed monochrome preview. The server validates the response, requires a family code and caps daily provider calls. No database migration is needed.

**Verification.** The isolated MySQL import and reimport matched the local lesson. Local HTTP checks covered credential denial and public assets. Automated checks exercise configuration, request limits, malformed responses, all placement targets and contrast pairs. Chrome checks used an isolated copy with dummy secrets and simulated responses. Two floor errors triggered the targeted round and reduced picture choices. The drawing location and image preview worked. New recordings were checked for file coverage and spot-checked by ear. No live OpenAI call or FTP deployment was made.

**Known environment difference.** The development computer could not connect to the configured database during the check. The local lesson used its packaged data with a notice. Check host connectivity after deployment. See README.md for commands and configuration.

## 2026-12-19 · Mathe-Bergbahn

**Goal.** Make both subjects accessible and practise the eight decimal arithmetic and three geometry goals from the learning sheet. The photos cover Themenbuch pages 48–61. The other referenced pages were unavailable, so geometry uses original figures and patterns aligned with the stated goals.

**Implementation.** A shared header links the existing French page and a separate maths page. Seven arithmetic stations use varied problems, hints, worked solutions and retries. A mixed round asks for the final result without prompting for the intermediate calculation. Five paper drawing tasks include printable templates, self-checks and resume. The browser stores maths scores separately. No database changes, new service calls or source photos are needed. The local PHP server can preview French with the bundled lesson when the MySQL driver is missing.

**Verification.** See README.md for commands. Checked generated problems independently, ran the existing French tests, and exercised the subject switch, audio and placement, all eight stations, mixed practice, retries, progress and print dimensions in local Chrome. Physical printing and production deployment remain unverified for this version.

## 2026-12-20 · Shared coins and fishing

**Goal.** Connect French and maths practice with a shared fishing shop, equipment, river and catch book.

**Implementation.** Solved tasks award coins once per day. Four starter items and twelve optional purchases affect access, bite selection, line tension and retrieval. The four spots have eight species. The PHP entry point and all illustrations and JS ship inside site/. The wallet is browser-local and independent of MySQL. No migration is required.

**Verification.** Checked purchases, rewards, favourite baits, catches and losses with node tests/fishing.mjs. Played through both subjects, purchases, reloading and catches in local Chrome, including touch, keyboard, two tabs and widths down to 320 px. The update has not been deployed.

## 2026-12-20 · Levels and shared learner accounts

**Goal.** Add difficulty, variety and cross-device progress with parent-managed learner names and PINs.

**Implementation.** Three independent difficulty settings per subject adjust scaffolding, listening choices and rewards. The maths generators cover 3,456 equations and 15 drawings. French adds a mixed vocabulary quiz, varied distractors and listening contrasts. The PHP session and MySQL layer covers both subjects and fishing. Existing installations need database/upgrade.sql, application write permissions and a separate PARENT_ACCESS_CODE. See README.md for setup, import and verification.

**Verification.** Imported schema and seed into isolated MySQL, repeated the upgrade, tested parent creation, PIN changes, legacy import, separate learners, two sessions, concurrent repeat rewards, shop and catch state. Checked the lesson UI in Chrome at phone and desktop widths. Automated checks cover the exercise pool, recommendations, vocabulary, game rules and account flow.

**Limits.** The current answer, canvas and live cast are transient. Practice is self-assessed in the client. Credentials, deployment and production data remain untouched.

## 2026-12-20 · Continuous practice, geometry and fishing expeditions

**Goal.** Let the learner practise without a daily reward ceiling and save for new fishing areas. Replace paper geometry with in-app construction and grading.

**Implementation.** Added Profi and Meister, seeded arithmetic beyond the introductory sets, more French choices and an optional Endlos mode per subject. Each fresh question has a reward identifier. The dot grid grades lines and circles, including segmented or reversed lines. Nine permanent purchases open six spots in the ocean, on polar ice and on Neris. The catch book contains 20 species. Existing account tables and environment settings work unchanged.

**Verification.** Checked generated answers and construction rules, 1,200 simulated fishing fights, prices and PHP parity. Tested local Chrome with two sessions against isolated MySQL. Verified automatic progression, further rounds at Meister, same-day repeat rewards, geometry feedback, travel purchases, a live simulated catch and cross-device updates. No production changes or paid API calls.

## 2026-12-20 · Parent dashboard and individual coin rewards

**Goal.** Halve the default work needed for the boat, let parents adjust rewards per child and show activity and progress across both subjects.

**Implementation.** Parents choose 1× to 5× in /manage/. New and existing learners default to 2×. The server applies the stored factor under the existing learner lock. Parent changes preserve purchases, earned coins and eligibility for the first browser import. The dashboard compares 7 or 30 Zurich calendar days with the preceding period, using saved outcomes and actual payouts. Corrected the recent-results key so repeated presentations contribute to one history per subject and level. Upload site/ with .htaccess and keep the server's .env. No database migration is needed.

**Verification.** Ran the checks in README.md and exercised the parent page and learner sessions in local Chrome with disposable MySQL. Tested factor changes during a maths round, account isolation, history with old and new task keys, and desktop, tablet and phone layouts. A fresh learner could buy the 900-coin boat after 50 first-try Meister completions. No live site or production data was changed.

**Limits.** The report measures logged tasks. It cannot reconstruct time spent, unfinished exercises or history from before account import. Sketches count towards activity and coins only.
