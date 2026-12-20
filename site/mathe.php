<?php
declare(strict_types=1);
require __DIR__ . '/accounts.php';
$profile = learnerProfile('math');
header('Cache-Control: no-store');
?>
<!doctype html>
<html lang="de-CH" translate="no">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="google" content="notranslate">
  <title>Mathe-Bergbahn · Lernhaus</title>
  <link rel="icon" href="assets/logo.svg">
  <link rel="preload" href="assets/fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/style.css">
  <link rel="stylesheet" href="assets/math/math.css">
</head>
<body class="math">
  <header>
    <div class="wrap header-row">
      <a class="brand" href="mathe.php"><img width="42" height="42" src="assets/logo.svg" alt="">Lernhaus</a>
      <?php $subject = 'math'; require __DIR__ . '/subjects.php'; ?>
      <button type="button" class="icon-button help" aria-label="Hilfe" aria-haspopup="dialog">?</button>
    </div>
  </header>
  <?php require __DIR__ . '/profile.php'; ?>
  <main class="wrap">
    <section id="valley" aria-labelledby="welcome">
      <div class="alps hero">
        <div class="cable" aria-hidden="true"><img class="cab" src="assets/math/gondola.svg" alt=""></div>
        <div class="welcome">
          <h1 id="welcome" tabindex="-1">Mathe-Bergbahn</h1>
          <p>Hilf Muri, den Gipfel zu erreichen. Mit jeder gelösten Aufgabe fährt die Gondel weiter.</p>
          <a href="#mix" class="primary" id="mix">Mix-Runde starten</a>
        </div>
      </div>
      <div class="station-head">
        <h2>Deine Stationen</h2>
        <span id="best"></span>
      </div>
      <div id="stations"></div>
    </section>
    <section id="ride" aria-labelledby="heading" hidden>
      <div class="ride-head">
        <a class="link-button" href="#stationen" id="back">Stationen</a>
        <h1 id="heading"></h1>
        <span id="counter"></span>
      </div>
      <div class="alps route" aria-hidden="true">
        <div class="cable"><div id="stops"></div><img class="cab" src="assets/math/gondola.svg" alt=""></div>
      </div>
      <div id="activity" class="card"></div>
    </section>
    <noscript>Für die Mathe-Bergbahn brauchst du JavaScript.</noscript>
    <p role="status" id="announcement" class="sr-only"></p>
  </main>
  <dialog id="help" aria-labelledby="help-title">
    <form method="dialog">
      <button class="icon-button close" aria-label="Schliessen">×</button>
      <h2 id="help-title">So fährst du mit</h2>
      <p>Wähle eine Station oder teste dich in der Mix-Runde mit allen sieben Rechenthemen. Es gibt kein Zeitlimit.</p>
      <p><strong>Endlos</strong> · Aktiviere den Schalter für neue Aufgaben ohne Pause. Ab 80 % gleich richtigen Antworten in einer Runde steigst du automatisch auf. Auf der höchsten Stufe übst du weiter. Du kannst den Schalter jederzeit ausschalten.</p>
      <p>Du kannst den Dezimalpunkt oder ein Komma eingeben. Ein Tipp ist immer erlaubt. Wenn du feststeckst, kannst du nach einem Versuch den Rechenweg anschauen.</p>
      <p>Für jede gleich richtig gelöste Aufgabe gibt es einen Stern. Auch nach einem Fehler fährt die Gondel weiter, sobald du die Aufgabe löst. Am Ende kannst du knifflige Aufgaben wiederholen.</p>
      <p>Im Zeichenatelier zeichnest du direkt im Punkteraster. Tippe mit dem Lineal auf Anfang und Ende, mit dem Zirkel auf Mitte und Rand. Prüfe dein Bild und verbessere orange markierte Teile.</p>
      <p id="save-info">Deine beste Sternzahl pro Station und in der Mix-Runde und die Rundennummern werden für jede Stufe gespeichert.</p>
      <p><strong>Angeln</strong> · Jede neue Rechnung und Zeichnung bringt je nach Stufe <span data-coins="5"></span> bis <span data-coins="9"></span> Münzen, nach einer Korrektur <span data-coins="3"></span> bis <span data-coins="7"></span>. Eine aufgedeckte Lösung bringt keine Münzen. Du kannst beliebig viele Runden spielen.</p>
      <button class="primary">Verstanden</button>
    </form>
    <button class="link-button" id="clear">Fortschritt dieser Stufe löschen</button>
  </dialog>
  <script type="module" src="assets/math/main.js"></script>
</body>
</html>
