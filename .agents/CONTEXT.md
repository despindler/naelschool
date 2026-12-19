# Lernhaus context

This is a family study app with a German (Switzerland) interface. French and maths share the subject switcher in site/subjects.php. The French unit, La maison, prepares for spoken directions followed by drawing an object in a building. Preserve the distinction between choosing the room and placing an object relative to furniture.

Maths starts at site/mathe.php and runs independently of the French data, MySQL and OpenAI. The modules in site/assets/math/ generate arithmetic rounds, serve SVG references for paper geometry and store only best scores, drawing progress and variation counters in local browser storage. The mixed round omits guided intermediate fields. Preserve decimal points in examples and accept commas in answers. Run node tests/math.mjs to check the displayed sums, intermediate results, estimates and regrouping choices.

The FTP web root is site/. Every runtime dependency stays there. The database setup scripts stay in database/ outside the public root. PHP 8.1+ serves bundled content or reads the same subject and unit from MySQL when configured in site/.env. Use the command in README.md including site/router.php when serving locally. On Apache, deploy site/.htaccess and verify dotfile access is denied before adding secrets.

The browser uses plain JS, SVG and a drawing canvas. The adaptive engine saves ten first-attempt error categories and a sequence number in browser storage. Local practice, all 200 recordings and geometry checks work without AI. Optional OpenAI calls go through site/api.php with a separate family code. Sketch recognition is disabled by default and requires explicit preview and submission. Never include secrets or raw model text in the public lesson.

Read README.md for setup and verification. The lesson files, generated SQL and audio keys need to stay consistent. Keep the original photos and any other credentials out of site/. Use test doubles for OpenAI checks.
