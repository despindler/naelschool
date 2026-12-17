# Lernhaus

The first subject is French. **La maison** uses German instructions, 52 French–German entries and 200 spoken placement tasks, including the original 15. All runtime files live in `site/`. Audio, illustrations, the font, local practice and the drawing position check work without an API key.

## Run locally

With PHP 8.1 or newer, run this command from the repository root.

```sh
php -S 127.0.0.1:8732 -t site site/router.php
```

Open [the lesson](http://127.0.0.1:8732/) in a modern browser. Use the router in that command. A plain PHP development server ignores `.htaccess` and could serve credential files. Enable `pdo_mysql` for MySQL and `curl` with a trusted CA bundle for OpenAI.

## Deploy via FTP

1. Upload the contents of `site/` **except the live .env** to a PHP 8.1+ web directory over a secure connection. Include hidden files `.htaccess` and `.env.example`. Keep `database/`, `origs/`, source photos, scripts and tests off the web server. The entry point is `index.php` and paths work from a subdirectory.
2. Before uploading secrets, confirm the deployed `.env.example` exists on disk and its URL returns HTTP 403 or 404. Check that `assets/practice.js` returns 200. Apache 2.4 must honour the supplied [access rules](site/.htaccess). On other servers configure equivalent blocking of dotfiles and internal PHP helpers. If the template downloads, fix access controls first. Use HTTPS.
3. Copy [site/.env.example](site/.env.example) to `site/.env` if you have not done so already. Supply credentials there. This file is git-ignored. Preserve the server's copy on updates. Keep secrets on one line, using matching quotes for spaces. Values are literal, including dollar signs and hashes. Use full lines for comments.

## Optional database

Leave `DB_NAME`, `DB_USER` and `DB_PASSWORD` empty to read the JSON files in `site/lessons/`. For MySQL, follow these steps.

1. Select an empty UTF-8 database in MySQL or MariaDB with JSON support. Import [schema.sql](database/schema.sql) and then [seed.sql](database/seed.sql) using your host’s database tool.
2. Enable PHP's `pdo_mysql` extension. Give the runtime database user read access to the four tables.
3. Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD` in `.env`. The old PHP configuration file is no longer used. The runtime never installs or resets the schema.
4. Reload the lesson. Under **Wortschatz**, check the six groups. Their sizes are 15, 10, 15, 5, 4 and 3. The first **Hörtraining** task should describe a chair beside a wardrobe.

Reimporting the seed preserves existing keyed rows. An unreachable database falls back to the packaged lesson with a visible banner. Authentication and schema errors stop loading. A hosting provider may restrict access from outside its network. MySQL supplies the original 15 exercises and the vocabulary. The extended practice pool uses the bundled patterns and audio. No schema change is required for this milestone.

## Optional OpenAI features

Set `OPENAI_API_KEY` and a distinct, hard-to-guess `OPENAI_ACCESS_CODE` (8–128 ASCII characters) in `.env`. Only the family code is entered in the UI. It stays in page memory until reload. Keep the site private for family use. The code protects paid requests, and there is no separate learner login.

- **Runde wählen → KI-Runde erstellen** asks [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) to select five combinations. The server sends a fixed French phrase bank, the focus category and a variation number. It validates five distinct IDs before the app plays local recordings. The default `OPENAI_MODEL` is `gpt-6-luna`. Any replacement must accept the same Responses API options and [structured output](https://developers.openai.com/api/docs/guides/structured-outputs).
- **Zeichentest → Lösung anzeigen** checks the location of the sketch locally. Set `OPENAI_DRAWINGS=true` only if you want optional object recognition. The child or parent can then preview a 160 × 160 monochrome sketch and explicitly submit it. The server reconstructs a PNG containing only these pixels. It accepts one of six object labels or an uncertain result. The suggestion never affects a score. The app does not store drawings.
- Keep uploads off for sketches containing names or personal details. Review [OpenAI's under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) before enabling. Children under 13 or the applicable age of digital consent require particular care. Do not process their personal data without the required Zero Data Retention setup. Each request uses `store: false`, which is distinct from [Zero Data Retention](https://developers.openai.com/api/docs/guides/your-data).
- `OPENAI_DAILY_LIMIT=20` limits provider attempts per UTC day for one installation on one server. A locked counter lives in PHP's temporary directory and may reset if the host clears it. Failed requests count. Set the limit to 0 to disable AI. Use a project budget as well. Neither page loads nor the ordinary exercises trigger paid requests.

## Practise for the test

Try a ten-minute session.

- **2 minutes in Wortschatz.** Start with Lernziel 2, especially *sur* and *sous*. Then hear a few pieces of furniture in Lernziel 3. Use **Deutsch abdecken** for recall and **Hörquiz starten** to choose a meaning by ear. **Weiter üben** moves through the selected group in sets of up to five.
- **5 minutes in Hörtraining.** Play the sentence once with the text hidden. Listen for the floor, room, object and position. Choose the object and a plus sign, then press **Überprüfen**. Replay slowly or show the text when needed. Try to say which clue changed after a mistake.
- **3 minutes in Zeichentest.** Start with the unseen round. Listen without reading, sketch with a finger, pen or mouse, or print the current house and draw on paper. Use **Lösung anzeigen** for comparison. A rough sketch is enough. Check the four clues separately.

In the first example, *dans la chambre à gauche* selects the room. *À côté de l’armoire* permits either side of the wardrobe. *À gauche de l’armoire* would require its left side. The first round uses left, right and beside. Later rounds add on, under and between. Other words, including *devant* and *derrière*, are covered in the vocabulary activity.

**Runde wählen → Neu mischen** creates five exercises locally. When the same clue is missed twice in the last ten first attempts, **Gezielt üben** starts with two sentences differing only in that clue. Two or more missed questions in the last five simplify the first three picture choices to two. **Passend weiterüben** applies these settings after a round. The browser stores only the last ten sets of missed categories and a variation counter for this unit. **Verlauf löschen** clears this practice history. In a browser without storage it lasts for the current tab. Reloading resets the active round and canvas.

## Verify and maintain

```sh
php tests/lesson.php
php tests/practice.php
php scripts/seed.php --check
node tests/placement.mjs
node tests/practice.mjs
```

Use a recent Node.js version (22.7+). For a browser check, play the first instruction, select the chair and tap either side of the wardrobe on the second floor in the left room. An incorrect floor should give a specific hint. Also try a wrong answer followed by the correct one in the quiz, and a drawing stroke followed by **Zurück**.

When editing the packaged data, run `php scripts/seed.php` to regenerate the SQL. `php scripts/audio-text.php` lists the spoken scripts. Keep each audio filename in sync with its word or task key. New speech can be built locally with Python 3.12, `piper-tts==1.9.2`, `lameenc==1.9.0`, NumPy, and the [SIWIS medium model and matching .onnx.json](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium). Run `python scripts/audio.py PATH_TO_MODEL.onnx` to generate all clips, or append selected keys such as `task-08 table`. Listen to regenerated clips before releasing them, as synthesis can vary. No generator or model files are needed on the server.

Use `--mix` in place of individual keys to regenerate the 185 additional clips. The tests simulate provider output and make no paid requests. See [asset credits](site/assets/credits.txt).
