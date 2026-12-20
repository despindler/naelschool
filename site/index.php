<?php
declare(strict_types=1);
require __DIR__ . '/accounts.php';
$profile = learnerProfile('fr');
ini_set('display_errors', '0');
require __DIR__ . '/practice.php';
header('Cache-Control: no-store');

try {
    $settings = appSettings();
    $offline = false;
    try {
        $lesson = loadLesson($settings['db']);
    } catch (PDOException $dbError) {
        $previewWithoutDriver = PHP_SAPI === 'cli-server' && !in_array('mysql', PDO::getAvailableDrivers(), true);
        if (!$previewWithoutDriver && !in_array((int) $dbError->getCode(), [2002, 2003, 2005], true)) {
            throw $dbError;
        }
        error_log('Lernhaus DB unreachable (' . $dbError->getCode() . '), serving bundled content');
        $lesson = packagedLesson();
        $offline = true;
    }
    $lesson['ai'] = ['enabled' => $settings['ai']['enabled'], 'vision' => $settings['ai']['vision']];
    $lesson['catalog'] = practiceCatalog();
    foreach ($lesson['tasks'] as $index => $task) {
        $parts = phrases($task);
        $lesson['tasks'][$index] += ['parts' => $parts, 'text' => sentence($parts)];
    }
    $json = json_encode($lesson, JSON_THROW_ON_ERROR | JSON_HEX_TAG | JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(503);
    error_log('Lernhaus lesson unavailable (' . get_class($e) . ', ' . $e->getCode() . ')');
    exit('<!doctype html><html lang="de-CH"><meta charset="utf-8"><title>Lernhaus</title>'
        . '<p>Die Französischlektion konnte nicht geladen werden. Bitte Konfiguration und Datenbank prüfen.</p>'
        . '<a href="mathe.php">Weiter zur Mathematik</a></html>');
}
?>
<!doctype html>
<html lang="de-CH" translate="no">
<head>
  <meta charset="utf-8">
  <meta name="google" content="notranslate">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>La maison · Lernhaus</title>
  <link rel="icon" href="assets/logo.svg">
  <link rel="preload" href="assets/fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
  <header>
    <div class="wrap header-row">
      <a class="brand" href="#hoeren"><img width="42" height="42" src="assets/logo.svg" alt="">Lernhaus</a>
      <?php $subject = 'fr'; require __DIR__ . '/subjects.php'; ?>
      <nav aria-label="Übungen">
        <a href="#hoeren" data-icon="headphones">Hörtraining</a>
        <a href="#woerter" data-icon="book">Wortschatz</a>
        <a href="#zeichnen" data-icon="pencil">Zeichentest</a>
      </nav>
      <button type="button" class="icon-button help" data-icon="help" aria-label="Hilfe"></button>
    </div>
  </header>
  <?php require __DIR__ . '/profile.php'; ?>
  <main class="wrap">
    <?php if ($offline): ?>
      <p class="connection-note" role="status">Datenbank nicht erreichbar. Du übst mit der mitgelieferten Lektion.</p>
    <?php endif; ?>
    <div class="title-row">
      <div>
        <h1 lang="fr">La maison</h1>
        <p id="intro"></p>
      </div>
      <button class="practice-open" id="change-round" data-icon="tune" aria-haspopup="dialog" aria-label="Runde wählen">Runde<span> wählen</span></button>
      <div id="progress"></div>
    </div>
    <div id="game">
      <section class="scene" aria-label="Haus mit fünf Stockwerken">
        <div id="house"></div>
        <canvas id="drawing" width="1440" height="1200" aria-label="Zeichenfläche über dem Haus" hidden></canvas>
      </section>
      <section id="panel" class="card" aria-label="Aufgabe"></section>
    </div>
    <section id="words" hidden aria-label="Wortschatz"></section>
    <p role="status" id="announcement" class="sr-only"></p>
    <p id="audio-error" role="alert" hidden>Der Ton konnte nicht abgespielt werden. Bitte versuche es erneut.</p>
    <noscript>Für die Übungen brauchst du JavaScript.</noscript>
  </main>
  <dialog id="help" aria-labelledby="help-title">
    <form method="dialog">
      <button class="icon-button close" data-icon="x" aria-label="Schliessen"></button>
      <h2 id="help-title">So übst du</h2>
      <p><strong>Hörtraining</strong> · Höre den Satz. Wähle ein Bild und tippe auf den passenden Platz im Haus. Du kannst deine Auswahl bis zum Prüfen ändern. Jede Runde hat fünf Aufgaben.</p>
      <p><strong>Endlos</strong> · Aktiviere den Schalter für neue Aufgaben ohne Pause. Ab 80 % gleich richtigen Antworten in einer Runde steigst du automatisch auf. Auf der höchsten Stufe übst du weiter. Du kannst den Schalter jederzeit ausschalten.</p>
      <p><strong>Stufe</strong> · Leicht zeigt dir den Text und zwei Bilder. Bei Mittel kannst du den Text einblenden. Ab Schwer hörst du nur den Satz und wählst aus sechs, acht oder zehn Bildern. Du darfst immer mehrmals hören.</p>
      <p><strong>Wortschatz</strong> · Hör dir die Wörter an. Decke die Übersetzungen ab oder teste dich im Hörquiz.</p>
      <p><strong>Zeichentest</strong> · Zeichne mit Finger, Stift oder Maus. Du kannst auch auf Papier üben und danach mit der Lösung vergleichen.</p>
      <p><strong>Merke dir die Reihenfolge</strong> · Stockwerk, Zimmer, Gegenstand, Platz. Das EG liegt direkt über dem UG.</p>
      <p><strong>Runde wählen</strong> · Nach zwei Fehlern beim gleichen Hinweis bekommst du passende Aufgaben. Deine letzten zehn Erstversuche helfen bei der Auswahl. Du kannst sie bei der Rundenauswahl löschen.</p>
      <p><strong>Angeln</strong> · Jede Aufgabe im Hörtraining und Hörquiz bringt je nach Stufe <span data-coins="5"></span> bis <span data-coins="9"></span> Münzen, nach einer Korrektur <span data-coins="3"></span> bis <span data-coins="7"></span>. Du kannst beliebig viele Runden spielen. Für eine richtig platzierte Skizze gibt es <span data-coins="2"></span> Münzen. Tippe auf die Münze, um den Angelladen zu öffnen.</p>
      <button class="primary" value="ok">Verstanden</button>
    </form>
  </dialog>
  <dialog id="rounds" aria-labelledby="round-title">
    <form method="dialog"><button class="icon-button close" data-icon="x" aria-label="Schliessen"></button></form>
    <h2 id="round-title">Runde wählen</h2>
    <div id="recommendation"></div>
    <div class="round-buttons">
      <button class="primary" id="tailored" data-icon="headphones">Gezielt üben</button>
      <button class="secondary" id="mixed" data-icon="repeat">Neu mischen</button>
      <button class="secondary" id="ai-round" data-icon="spark" hidden>KI-Runde erstellen</button>
      <button class="link-button" id="book-round" data-icon="book">Zur ersten Runde</button>
    </div>
    <p class="round-note">Eine neue Runde ersetzt die aktuelle Übung.</p>
  </dialog>
  <dialog id="ai-dialog" aria-labelledby="ai-title">
    <form id="ai-form">
      <button type="button" class="icon-button close" data-icon="x" aria-label="Abbrechen"></button>
      <h2 id="ai-title"></h2>
      <p id="ai-info"></p>
      <canvas id="sketch-preview" width="160" height="160" hidden></canvas>
      <label id="code-label">Familiencode
        <input type="password" id="family-code" autocomplete="off" required minlength="8" maxlength="128">
      </label>
      <p id="ai-status" role="status"></p>
      <button class="primary" id="ai-submit"></button>
      <button type="button" class="link-button" id="local-fallback"></button>
    </form>
  </dialog>
  <script id="lesson-data" type="application/json"><?= $json ?></script>
  <script type="module" src="assets/app.js"></script>
</body>
</html>
