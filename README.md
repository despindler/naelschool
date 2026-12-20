# Lernhaus

Use the subject switcher at the top to move between **Französisch** and **Mathematik**. Both use Swiss German spelling. **La maison** has 52 French–German entries and 200 spoken placement tasks, including the original 15. **Mathe-Bergbahn** has seven arithmetic stations, a mixed round and an interactive geometry workshop. All runtime files live in `site/`. Both subjects work without an API key.

## Run locally

With PHP 8.1 or newer, run this command from the repository root.

```sh
php -S 127.0.0.1:8732 -t site site/router.php
```

Open [French](http://127.0.0.1:8732/), [maths](http://127.0.0.1:8732/mathe.php) or [the river](http://127.0.0.1:8732/angeln.php) in a modern browser. Use the router in that command. A plain PHP development server ignores `.htaccess` and could serve credential files. Enable `pdo_mysql` for MySQL and `curl` with a trusted CA bundle for OpenAI. With empty database and parent settings the app runs as a local preview using browser storage. The loopback development server also permits this preview if the MySQL driver is missing and the parent code is empty.

## Deploy via FTP

**Updating from the account version** only requires uploading the updated `site/` files, including `manage/`, `assets/` and the hidden `.htaccess`. Keep the existing `.env`. The parent dashboard and reward settings use the existing account tables. No SQL update is required. Reload open tabs after the upload.

1. Upload the contents of `site/` **except the live .env** to a PHP 8.1+ web directory over a secure connection. Include hidden files `.htaccess` and `.env.example`. Keep `database/`, `origs/`, source photos, scripts and tests off the web server. The entry point is `index.php` and paths work from a subdirectory.
2. Before uploading secrets, confirm the deployed `.env.example` exists on disk and its URL returns HTTP 403 or 404. Check that `assets/practice.js` returns 200. Apache 2.4 must honour the supplied [access rules](site/.htaccess). On other servers configure equivalent blocking of dotfiles and internal PHP helpers. If the template downloads, fix access controls first. Use HTTPS.
3. Copy [site/.env.example](site/.env.example) to `site/.env` if you have not done so already. Supply credentials there. This file is git-ignored. Preserve the server's copy on updates. Keep secrets on one line, using matching quotes for spaces. Values are literal, including dollar signs and hashes. Use full lines for comments.

## Accounts and database setup

1. Back up the existing MySQL or MariaDB database. For an **existing French installation**, run [upgrade.sql](database/upgrade.sql) in that database. It adds three tables and is safe to re-run. Keep the old tables and seed. For a **new database**, import [schema.sql](database/schema.sql) followed by [seed.sql](database/seed.sql). Use UTF-8 and a server with JSON support.
2. Enable PHP sessions and `pdo_mysql`. Grant the application user `SELECT` on `subjects`, `units`, `vocabulary` and `exercises`, `SELECT, INSERT, UPDATE` on `learners`, `SELECT, INSERT` on `learner_attempts` and `SELECT, INSERT, UPDATE, DELETE` on `login_limits`. A previously read-only lesson user needs these extra permissions.
3. Set the five `DB_` values in the server's `.env`. Add `PARENT_ACCESS_CODE="your own long random passphrase"` in plain text, using a different value from the OpenAI family code. An empty parent code disables management. Upload all updated runtime files including `manage/` and hidden `.htaccess`. Preserve the server's `.env`. Set up the host to redirect HTTP to HTTPS. Account pages require HTTPS outside loopback.
4. Open `/manage/` under the installation URL, enter the parent code and create a unique name or nickname and a 4–8 digit PIN. Leading zeroes count. Sign out of management before handing over the device. Open the same address on another device and sign in at the normal home page with that name and PIN. In management, select a child and open **PIN ändern** to change their PIN. Existing sessions for that learner will need to sign in again.

**First sign-in with existing progress.** Use the original browser and HTTPS address first. Select **Spielstand übernehmen** to move that browser's old maths scores, French practice record, coins, inventory and catches into the empty account. Old maths scores go to **Mittel**. Import removes the three original browser saves after server confirmation. **Leer starten** leaves the browser data alone. Only an untouched account can import, and separate browser saves cannot be merged.

**What follows the learner.** MySQL holds PIN hashes, per-subject difficulty, practice counters, recent attempts, best scores, geometry progress, rewards, purchases, equipped gear and catches. `learner_attempts` records a presentation ID and task in the task column, together with difficulty, outcome, award and time. Resetting practice in the UI clears the relevant counters and recommendations. It keeps the reward log and game. The app reads fresh data when opening a page and refreshes the wallet on return to the tab. Wait for **Gespeichert** or the checkmark before closing the browser. A connection problem displays a warning. Signed-in sessions require the database.

Unfinished answers, canvas strokes and a fishing cast stay in the open tab. The original French entries and 15 tasks come from MySQL. Recordings, additional sentence combinations, arithmetic generators, geometry templates and fishing rules ship with `site/`. The server handles rewards and purchases under a per-learner lock. Correctness is assessed in the browser for family practice. The coins have no monetary value.

## Parent dashboard

Open **Für Eltern** at `/manage/`. Under **Lernkonten**, each name shows today's task count. Select a child and choose **7 Tage** or **30 Tage**. The period includes today in Zurich. **Vorher** compares the preceding period of the same length. The chart shows daily tasks by subject. Expand **Themen und Stufen** to see first-try results for each topic and difficulty. The level beside each subject is the child's current selection.

The dashboard uses saved account attempts. First-try accuracy includes corrected answers and revealed solutions in the denominator. Recorded sketches count towards activity and earnings only. Abandoned exercises, individual retries, time spent and practice before account import are unavailable. **Verdient** sums the coins actually awarded during the period. **Guthaben** shows the current spendable balance.

Choose **Münzfaktor** when creating a learner or select an existing child, choose **1×** through **5×** and press **Faktor speichern**. The preview shows the number of first-try Meister answers needed to buy the 900-coin boat starting from zero. The factor applies to future rewards across both subjects and devices. Balances, previous earnings, inventory and shop prices stay unchanged.

## Difficulty

Each subject starts on **Mittel**. Choose a level independently for each subject. A finished round always offers another round. Enable **Endlos** to continue immediately. After a round with at least 80% correct on the first try, Endlos advances one level automatically. At Meister, practice continues at that level. The French sketch comparison has no automatic level changes. The setting is saved separately for each subject. During practice, after at least five completed questions the app suggests a change based on the last ten results at that level. At 80% first-time success or better it suggests trying the next level. Below 50% it suggests stepping down. The learner always decides.

| Level | Maths | French listening | Vocabulary |
| --- | --- | --- | --- |
| Leicht | Shorter calculations and simple decimals | 2 pictures, transcript open | 2 meanings |
| Mittel | Guided intermediate steps and written arithmetic | 4 pictures, transcript on request | 3 meanings |
| Schwer | Multi-step work, closer estimates and fewer prompts | 6 pictures, transcript after solving | 4 meanings |
| Profi | Larger numbers and extra operations | 8 pictures and similar rooms | 5 meanings |
| Meister | Longer chains and closer estimates | 10 pictures and similar rooms | 6 meanings |

## Coins and fishing

**Angeln** opens the river. The coin counter opens **Angelladen**. These are play coins. Every newly presented question can earn coins, even when practising the same material again on the same day. Re-sending the same completed attempt does not pay twice. Ordinary practice has no daily cap and uses no paid requests.

New and existing accounts default to **2×**, as does local preview. At 2× the boat takes 50 first-try Meister answers. Choosing 1× restores the original rewards.

| Activity | Coins at 2× |
| --- | ---: |
| First correct attempt in French placement, vocabulary quiz, arithmetic or geometry | 10 / 12 / 14 / 16 / 18 |
| Corrected answer in those activities | 6 / 8 / 10 / 12 / 14 |
| Correct sketch position in French | 4 |
| Revealing a solution, showing an empty sketch, fishing or resubmitting a completed attempt | 0 |

A full starter kit is free. Select the 8 m spot and press **Auswerfen**. When the float jumps, press **Jetzt anschlagen!**. Hold **Einholen** and release when the gauge turns yellow. Resume when the tension drops. Short taps and the space bar also work. Losing a fish costs nothing.

The four shop categories include starter equipment and three upgrades each. A longer rod reaches more spots. Stronger line slows tension growth. The reel affects retrieval speed. A favourite bait shortens the wait and makes the matching fish more likely. Purchases equip immediately. Swap owned items freely. **Fangbuch** shows 20 species, their spots and favourite baits, total catches and personal length records. Names, prices and stats are fictional. The [Angelschnur.ch catalogue](https://angelschnur.ch/) informed the equipment types. All artwork is provided locally.

### Expeditions

Use **Angelladen → Reisen** to choose a destination and preview its fish. Each purchase is permanent. The transport and fishing kit unlock the first spot. The last device opens the second. Owned expedition equipment works automatically when visiting that area. The regular bait, reel and line still influence catches.

| Destination | Transport | Fishing kit | Second spot | Total coins |
| --- | --- | --- | --- | ---: |
| Hochsee | Motorboot Marlin · 900 | Hochsee-Set · 350 | Tiefensonar · 650 | 1,900 |
| Polareis | Polar-Raupe · 1,900 | Eisbohrer-Set · 700 | Wärmesonde · 1,250 | 3,850 |
| Neris | Sternenschiff Lyra · 4,600 | Plasma-Angel · 1,500 | Sternentor · 3,200 | 9,300 |

At sea, watch the swell. Under the ice, allow for sudden bursts. On Neris, gravity changes during the fight. The ten spots hold two species each. Travel and fishing have no per-trip cost.

## Maths practice

Start with **Mix-Runde starten**. Each of the seven questions samples one arithmetic station. In the mix, the child chooses a method. Use the individual stations to practise intermediate steps, then return to the mix with fresh numbers.

| Station | Skill | Themenbuch |
| --- | --- | --- |
| Plus & Minus | Mental arithmetic, splitting decimals and lining up written calculations | 48–51 |
| Punkt setzen | Tap the missing decimal point in an equation | 49, 52–53 |
| Mal & Geteilt | Multiply and divide decimals mentally and in stages | 52–55 |
| Zehner & Hunderter | Split factors and divisors into a small number and a power of ten | 54–55 |
| Überschlagen | Use rounded quantities to find the nearest estimate | 56–59 |
| Zahlenpaare | Select two terms to regroup, then finish the sum or product | 60–61 |
| Rechentricks | Multiply by 10, 100 or 1000, then halve for 5, 50, 500 or subtract one copy for 9, 99, 999 | 61 |

The first three levels begin with 3,456 distinct equations across 32 variations per station. After that, seeded generators continue with new combinations. Profi and Meister use these generators from the beginning. Individual questions may recur. Mixed rounds sample every station. Each station has five tasks except **Rechentricks**, which has six. Both a point and a comma work for decimal input. A correct first attempt earns a star, even after a hint. After a mistake, retry or inspect the worked solution. At the summit, **Knifflige Aufgaben üben** repeats just the missed questions. A short replay does not replace a full round's best score.

**Zeichenatelier** runs directly on a dot grid. Use **Lineal** to tap the two endpoints of each line and **Zirkel** to tap the centre and a point on the circle. Arrow keys and Enter work too. **Zurück** cancels the selected point or undoes the last stroke. Copy figures, construct circles, reflect a shape and continue patterns. **Überprüfen** highlights incorrect strokes in orange and checks missing parts. Either direction of a line and multiple collinear sections are accepted. No drawing is uploaded.

**Hilfe → Fortschritt dieser Stufe löschen** resets maths scores for the current level. Leaving a round discards its unfinished answers.

## Optional OpenAI features

Set `OPENAI_API_KEY` and a distinct, hard-to-guess `OPENAI_ACCESS_CODE` (8–128 ASCII characters) in `.env`. Only the family code is entered in the UI. It stays in page memory until reload. Keep the site private for family use. The code protects paid requests independently of learner and parent sign-in.

- **Runde wählen → KI-Runde erstellen** asks [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) to select five combinations. The server sends a fixed French phrase bank, the focus category and a variation number. It validates five distinct IDs before the app plays local recordings. The default `OPENAI_MODEL` is `gpt-6-luna`. Any replacement must accept the same Responses API options and [structured output](https://developers.openai.com/api/docs/guides/structured-outputs).
- **Zeichentest → Lösung anzeigen** checks the location of the sketch locally. Set `OPENAI_DRAWINGS=true` only if you want optional object recognition. The child or parent can then preview a 160 × 160 monochrome sketch and explicitly submit it. The server reconstructs a PNG containing only these pixels. It accepts one of six object labels or an uncertain result. The suggestion never affects a score. The app does not store drawings.
- Keep uploads off for sketches containing names or personal details. Review [OpenAI's under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) before enabling. Children under 13 or the applicable age of digital consent require particular care. Do not process their personal data without the required Zero Data Retention setup. Each request uses `store: false`, which is distinct from [Zero Data Retention](https://developers.openai.com/api/docs/guides/your-data).
- `OPENAI_DAILY_LIMIT=20` limits provider attempts per UTC day for one installation on one server. A locked counter lives in PHP's temporary directory and may reset if the host clears it. Failed requests count. Set the limit to 0 to disable AI. Use a project budget as well. Neither page loads nor the ordinary exercises trigger paid requests.

## French practice

Try a ten-minute session.

- **2 minutes in Wortschatz.** Start with Lernziel 2, especially *sur* and *sous*. Then hear a few pieces of furniture in Lernziel 3. Use **Deutsch abdecken** for recall and **Hörquiz starten** to choose a meaning by ear. **Nächste Runde** moves through the selected group in shuffled sets of up to five. **Alle Lernziele mischen** practises all 52 entries.
- **5 minutes in Hörtraining.** Play the sentence once with the text hidden. Listen for the floor, room, object and position. Choose the object and a plus sign, then press **Überprüfen**. Replay slowly or show the text when needed. Try to say which clue changed after a mistake.
- **3 minutes in Zeichentest.** Start with the unseen round. Listen without reading, sketch with a finger, pen or mouse, or print the current house and draw on paper. Use **Lösung anzeigen** for comparison. A rough sketch is enough. Check the four clues separately.

In the first example, *dans la chambre à gauche* selects the room. *À côté de l’armoire* permits either side of the wardrobe. *À gauche de l’armoire* would require its left side. The first round uses left, right and beside. Later rounds add on, under and between. Other words, including *devant* and *derrière*, are covered in the vocabulary activity.

**Runde wählen → Neu mischen** creates five exercises locally. When the same clue is missed twice in the last ten first attempts, **Gezielt üben** starts with two sentences differing only in that clue. On Mittel, two or more missed questions in the last five simplify the first three picture choices to two. **Weiter mit 5 neuen Aufgaben** applies these settings after a round. **Verlauf löschen** clears French practice counters and the recent skill history. Reloading resets the active question and canvas.

## Verify and maintain

```sh
php tests/lesson.php
php tests/practice.php
php tests/dashboard.php
php scripts/seed.php --check
node tests/placement.mjs
node tests/practice.mjs
node tests/math.mjs
node tests/fishing.mjs
```

For the optional account integration test, run a separate local copy with a disposable seeded database, set the environment variable `LERNHAUS_TEST_PARENT` to its test parent code and run `node tests/accounts.mjs 8732` using the local server port. It creates two test learners and checks dashboard access and totals, per-child factors, shared sessions, import protection, rewards, gear, catch records and PIN revocation.

Use a recent Node.js version (22.7+). For a browser check, play the first instruction, select the chair and tap either side of the wardrobe on the second floor in the left room. An incorrect floor should give a specific hint. Also try a wrong answer followed by the correct one in the quiz, and a drawing stroke followed by **Zurück**.

Switch to **Mathematik**. On Mittel with a fresh account, **Plus & Minus** starts with `3.4 + 2.9`. Try `63`, then `6,3`. Check the decimal-point hint and the moving gondola. In **Zeichenatelier**, draw a wrong line, check it, undo it and finish the construction. Enable **Endlos** and verify a successful round continues on the next level. Switch back to French to check playback.

For a fresh fishing check on Leicht with the default factor, solve one French placement and one maths exercise correctly on the first try. Spend 10 of the 20 coins on **Köder → Goldspinner**. Reload and verify the new bait is equipped, catch a fish and check the entry in **Fangbuch**.

When editing the packaged data, run `php scripts/seed.php` to regenerate the SQL. `php scripts/audio-text.php` lists the spoken scripts. Keep each audio filename in sync with its word or task key. New speech can be built locally with Python 3.12, `piper-tts==1.9.2`, `lameenc==1.9.0`, NumPy, and the [SIWIS medium model and matching .onnx.json](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium). Run `python scripts/audio.py PATH_TO_MODEL.onnx` to generate all clips, or append selected keys such as `task-08 table`. Listen to regenerated clips before releasing them, as synthesis can vary. No generator or model files are needed on the server.

Use `--mix` in place of individual keys to regenerate the 185 additional clips. The tests simulate provider output and make no paid requests. See [asset credits](site/assets/credits.txt).
