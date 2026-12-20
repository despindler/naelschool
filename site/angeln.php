<?php
declare(strict_types=1);
require __DIR__ . '/accounts.php';
$profile = learnerProfile('fish');
header('Cache-Control: no-store');
?>
<!doctype html>
<html lang="de-CH" translate="no">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Angeln · Lernhaus</title>
  <link rel="icon" href="assets/logo.svg">
  <link rel="preload" href="assets/fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/style.css">
  <link rel="stylesheet" href="assets/fishing/river.css">
</head>
<body class="fishing">
  <header>
    <div class="wrap header-row">
      <a class="brand" href="./"><img width="42" height="42" src="assets/logo.svg" alt="">Lernhaus</a>
      <?php $subject = 'fish'; require __DIR__ . '/subjects.php'; ?>
      <button class="help icon-button" aria-label="Hilfe">?</button>
    </div>
  </header>
  <?php require __DIR__ . '/profile.php'; ?>
  <main class="wrap">
    <div class="fish-heading">
      <h1 id="title">Am Bergfluss</h1>
      <div class="fish-links" role="navigation" aria-label="Angeln">
        <a href="#fluss">Angeln</a><a href="#shop">Angelladen</a><a href="#buch">Fangbuch</a>
      </div>
    </div>
    <p data-saving hidden></p>
    <section id="river" hidden>
      <div id="places" aria-label="Reiseziele" role="navigation"></div>
      <div class="waterside">
        <div id="scene" aria-label="Angelplätze am Bergfluss">
          <svg viewBox="0 0 1000 540" aria-hidden="true">
            <g class="water-motion" fill="none" stroke="#dcffff" stroke-linecap="round" stroke-width="4" opacity=".65">
              <path d="M311 259h75m12 0h18m200 70h90m-55 5h71m-391 107h45m330 5h85m5 0h31m-361 26h112m-100 8h60"/>
            </g>
            <g fill="#035977" opacity=".45">
              <path class="swim" d="M591 417q39-20 68 0-29 15-68 0l-14 10v-20Z"/>
              <path class="swim" d="M754 257q22-13 55 0-33 13-55 0l-12 7v-14Z"/>
            </g>
            <image href="assets/fishing/muri.svg" width="218" height="228" x="42" y="184"/>
            <g id="rig" stroke-linecap="round" fill="none">
              <path id="pole-shadow" stroke="#223f53" stroke-width="9"/>
              <path id="pole" stroke-width="5"/>
              <path id="wire" stroke="white" stroke-width="2.4"/>
              <path d="M170 338L202 309" stroke="#623826" stroke-width="14"/>
              <path d="M170 338L202 309" stroke="#dc965a" stroke-width="8"/>
              <path d="M201 311 215 331" stroke="#25394b" stroke-width="7"/>
              <circle id="reel" cx="216" cy="333" r="13" stroke="#243b53" stroke-width="4"/>
              <path d="M216 332l13 5" stroke="#ffebbc" stroke-width="5"/>
            </g>
            <g id="float">
              <g id="ripples" stroke="white" fill="none" stroke-width="3"><ellipse rx="28" ry="8"/><ellipse rx="47" ry="14" opacity=".6"/></g>
              <path stroke="#334764" stroke-width="4" d="M0 0V-32"/>
              <ellipse rx="10" ry="14" cy="-7" fill="white" stroke="#253651" stroke-width="2.5"/>
              <path fill="#f05238" d="M-9-7A9 13 0 0 1 9-7Z"/>
            </g>
            <g id="splash" stroke="#d8ffff" stroke-linecap="round" stroke-width="6" fill="none">
              <path d="M-14 -12l-18-24M-2-23V-51M10-16l23-20M19 0l24-5M-21 0l-28-6"/>
            </g>
            <g id="shadow-fish" fill="#075975" opacity=".8"><path d="M-38 0Q-8-27 36-3L57-15 53 15 36 3Q-8 27-38 0Z"/></g>
          </svg>
          <a href="#shop" class="hut">Shop</a>
          <div id="markers"></div>
        </div>
        <div id="controls" class="card" aria-label="Angelspiel">
          <div id="instructions" aria-live="polite"></div>
          <div id="meters" hidden>
            <label>Fisch einholen <b id="percent"></b></label>
            <div class="meter"><i id="progress-fish"></i></div>
            <label>Schnurspannung <b id="warning"></b></label>
            <div class="meter"><i id="strain"></i></div>
          </div>
          <button class="primary" id="action"></button>
          <button class="link-button" id="cancel" hidden>Wurf abbrechen</button>
        </div>
      </div>
      <div id="passport" hidden></div>
      <div class="kit-title"><h2>Deine Ausrüstung</h2><a href="#shop" class="link-button">Zum Angelladen</a></div>
      <div id="kit"></div>
    </section>
    <section id="store" hidden>
      <div class="store-head">
        <div class="departments" role="group" aria-label="Warengruppe"></div>
        <button id="earning" class="link-button">Wie verdiene ich Münzen?</button>
      </div>
      <div id="trips" hidden></div>
      <div class="products" id="shelf"></div>
      <div class="shop-footer"><a href="#fluss" class="primary">Zum Angelplatz</a></div>
    </section>
    <section id="book" hidden>
      <p id="totals"></p>
      <div class="products" id="collection"></div>
    </section>
    <dialog id="info" aria-labelledby="info-title">
      <form method="dialog"><button class="icon-button close" aria-label="Schliessen">×</button></form>
      <h2 id="info-title">Münzen sammeln und angeln</h2>
      <p>Mit jeder gelösten Aufgabe in Französisch und Mathe verdienst du <b><span data-coins="5"></span> bis <span data-coins="9"></span> Münzen</b>, nach einer Korrektur <b><span data-coins="3"></span> bis <span data-coins="7"></span></b>. Ein Tipp ist erlaubt. Aufgedeckte Lösungen bringen keine Münzen.</p>
      <p>Für eine richtig platzierte Skizze in Französisch gibt es <span data-coins="2"></span> Münzen. Jede neue Runde zählt, auch wenn du eine Aufgabe schon kennst.</p>
      <p>Unter <b>Reisen</b> im Angelladen findest du drei Expeditionen. Transport und Spezialausrüstung öffnen den ersten Platz. Das dritte Gerät öffnet jeweils den zweiten. Das Zubehör ist vor Ort automatisch aktiv.</p>
      <p>Dein Startset ist gratis. Wähle einen Platz im Fluss, wirf aus und warte, bis der Schwimmer zuckt. Tippe auf <b>Anschlagen</b>. Halte dann <b>Einholen</b> gedrückt und lasse bei hoher Spannung los. Das geht auch mit der Leertaste.</p>
      <p>Alle Köder kannst du immer wieder verwenden. Ein entkommener Fisch kostet dich nichts.</p>
      <div class="study"><a class="secondary" href="./">Französisch üben</a><a class="secondary" href="mathe.php">Mathe üben</a></div>
    </dialog>
    <dialog id="purchase" aria-labelledby="buy-title"></dialog>
    <noscript>Zum Angeln brauchst du JavaScript.</noscript>
  </main>
  <script type="module" src="assets/fishing/main.js"></script>
</body>
</html>
