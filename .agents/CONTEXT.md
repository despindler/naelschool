# Lernhaus context

This is a family study app with a German (Switzerland) interface. French and maths share the subject switcher in site/subjects.php. The French unit, La maison, prepares for spoken directions followed by drawing an object in a building. Preserve the distinction between choosing the room and placing an object relative to furniture.

Maths starts at site/mathe.php and uses the shared account layer and runs without OpenAI. The modules in site/assets/math/ generate arithmetic rounds, serve SVG references for paper geometry and track best scores, drawing progress and variation counters per level. The mixed round omits guided intermediate fields. Preserve decimal points in examples and accept commas in answers. Run node tests/math.mjs to check the displayed sums, intermediate results, estimates and regrouping choices.

The FTP web root is site/. Every runtime dependency stays there. The database setup scripts stay in database/ outside the public root. PHP 8.1+ serves bundled content or reads the same subject and unit from MySQL when configured in site/.env. Use the command in README.md including site/router.php when serving locally. On Apache, deploy site/.htaccess and verify dotfile access is denied before adding secrets.

The browser uses plain JS, SVG and a drawing canvas. The adaptive engine saves ten first-attempt error categories and a sequence number per learner. Local practice, all 200 recordings and geometry checks work without AI. Optional OpenAI calls go through site/api.php with a separate family code. Sketch recognition is disabled by default and requires explicit preview and submission. Never include secrets or raw model text in the public lesson.

Both subjects award play coins through site/assets/wallet.js. Signed-in practice, wallet and catch data use MySQL. Local preview uses browser storage. The game starts at site/angeln.php. Item and reward rules live in site/assets/fishing/tackle.js and site/state.php. Seeded cast and fight mechanics live in game.js. Run node tests/fishing.mjs. The game has no payment or provider dependency.

When MySQL is configured all subjects require a learner name and parent-set PIN. The parent code for /manage/ is PARENT_ACCESS_CODE, independent of OpenAI. Keep credentials and PINs out of page data and logs. Accounts use site/accounts.php, site/konto.php, site/manage/ and site/assets/profile.js. site/progress.php applies validated events under a learner row lock. Preserve per-day task deduplication across levels and the empty-account-only browser import. Use database/upgrade.sql for pre-account installations. Keep schema.sql consistent with it. Run tests/accounts.mjs against a disposable local database as described in README.md.

Read README.md for setup and verification. The lesson files, generated SQL and audio keys need to stay consistent. Keep the original photos and any other credentials out of site/. Use test doubles for OpenAI checks.
