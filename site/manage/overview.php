<?php
declare(strict_types=1);
if (empty($parent)) {
    http_response_code(404);
    exit;
}

function factorChoices(int $selected): void
{
    ?>
    <fieldset class="factors">
      <legend>Münzfaktor</legend>
      <?php foreach (REWARD_FACTORS as $factor):
          $pay = baseReward('first', 4) * $factor;
          $tasks = (int)ceil(EXPEDITIONS[0]['boat'] / $pay);
          ?>
        <label>
          <input type="radio" name="factor" value="<?= $factor ?>" <?= $factor === $selected ? 'checked' : '' ?>>
          <span><?= $factor ?>×</span>
          <small>Auf «Meister» bringt jede auf Anhieb gelöste Aufgabe <b><?= $pay ?> Münzen</b>.
            So reichen <b><?= $tasks ?> Aufgaben</b> fürs Motorboot.</small>
        </label>
      <?php endforeach ?>
    </fieldset>
    <?php
}

function activityChart(array $report, int $days): void
{
    $week = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    ?>
    <div class="chart-head">
      <h3>Aufgaben pro Tag</h3>
      <div class="legend"><span class="math">Mathe</span><span class="fr">Französisch</span></div>
    </div>
    <?php if (!$report['active']): ?>
      <p class="empty">In diesem Zeitraum wurden noch keine Aufgaben gespeichert.</p>
    <?php else: ?>
      <div class="chart days-<?= $days ?>">
        <?php foreach ($report['daily'] as $day => $counts):
            $date = new DateTimeImmutable($day);
            $n = array_sum($counts);
            $caption = $date->format('d.m.') . ' · ' . $counts['math'] . ' Mathe · ' . $counts['fr'] . ' Französisch';
            ?>
          <div class="day" tabindex="0" role="img" aria-label="<?= $caption ?>">
            <div class="column">
              <?php if ($days === 7): ?><b><?= $n ?></b><?php endif ?>
              <div class="stack" style="height:<?= round($n * 100 / $report['peak'], 2) ?>%">
                <i class="fr" style="flex:<?= $counts['fr'] ?>"></i>
                <i class="math" style="flex:<?= $counts['math'] ?>"></i>
              </div>
            </div>
            <span><?= $days === 7 ? $week[$date->format('w')] : $date->format('j') . '.' ?></span>
            <small><?= $caption ?></small>
          </div>
        <?php endforeach ?>
      </div>
    <?php endif ?>
    <?php
}

function subjectCard(array $report, string $subject, string $title): void
{
    $stats = $report['current'][$subject];
    $before = $report['previous'][$subject];
    ?>
    <section class="card subject <?= $subject ?>">
      <div class="subject-head">
        <h3><?= $title ?></h3>
        <span>Stufe <?= LEVEL_NAMES[$report['levels'][$subject] ?? 1] ?></span>
      </div>
      <?php if (!$stats->total): ?>
        <p class="empty">Keine Aufgaben in diesem Zeitraum.</p>
      <?php else: ?>
        <?php if ($stats->graded()): ?>
          <p class="rate"><b><?= $stats->rate() ?></b> auf Anhieb
            <?php if ($before->graded()): ?> · vorher <?= $before->rate() ?><?php endif ?>
          </p>
          <progress value="<?= $stats->first ?>" max="<?= $stats->graded() ?>" aria-label="Auf Anhieb richtig"></progress>
        <?php endif ?>
        <dl>
          <div><dt>Aufgaben insgesamt</dt><dd><?= $stats->total ?></dd></div>
          <div><dt>Auf Anhieb richtig</dt><dd><?= $stats->first ?></dd></div>
          <div><dt>Nach Korrektur richtig</dt><dd><?= $stats->corrected ?></dd></div>
          <div><dt>Lösung aufgedeckt</dt><dd><?= $stats->shown ?></dd></div>
          <?php if ($stats->drawing): ?><div><dt>Skizzen</dt><dd><?= $stats->drawing ?></dd></div><?php endif ?>
        </dl>
        <details>
          <summary>Themen und Stufen</summary>
          <table>
            <thead><tr><th>Thema</th><th>Stufe</th><th>Auf Anhieb</th></tr></thead>
            <tbody>
            <?php foreach ($report['topics'][$subject] as $topic => $levels): ?>
              <?php foreach ($levels as $level => $row): ?>
                <tr><td><?= html(TOPIC_NAMES[$topic] ?? $topic) ?></td><td><?= LEVEL_NAMES[$level] ?></td>
                  <td><?= $row->graded() ? $row->first . ' von ' . $row->graded() : $row->drawing . ' gezeichnet' ?></td></tr>
              <?php endforeach ?>
            <?php endforeach ?>
            </tbody>
          </table>
        </details>
      <?php endif ?>
    </section>
    <?php
}

accountHead('Lernfortschritt', '../', true);
?>
<body class="parents">
<header>
  <div class="wrap">
    <a class="brand" href="./"><img width="42" height="42" src="../assets/logo.svg" alt="">Lernhaus</a>
    <span>Für Eltern</span>
    <form method="post"><?= hiddenToken() ?><button class="link-button" name="logout">Abmelden</button></form>
  </div>
</header>
<main class="wrap">
  <div class="heading">
    <h1>Lernfortschritt</h1>
    <?php if ($users): ?>
      <div class="subjects" role="group" aria-label="Zeitraum">
        <?php foreach ([7, 30] as $period): ?>
          <a href="<?= html(manageLink($child, $period)) ?>" <?= $days === $period ? 'aria-current="true"' : '' ?>><?= $period ?> Tage</a>
        <?php endforeach ?>
      </div>
    <?php endif ?>
  </div>
  <?php if ($message): ?><p class="notice" role="status"><?= html($message) ?></p><?php endif ?>
  <?php if ($error): ?><p class="notice problem" role="alert"><?= html($error) ?></p><?php endif ?>
  <div class="layout">
    <section class="card children">
      <h2>Lernkonten</h2>
      <?php foreach ($users as $id => $entry): ?>
        <a href="<?= html(manageLink($id, $days)) ?>" <?= $id === $child ? 'aria-current="true"' : '' ?>>
          <b><?= html($entry['name']) ?></b><span><?= $entry['today'] ?> heute</span>
        </a>
      <?php endforeach ?>
      <details <?= !$users || $creating ? 'open' : '' ?>>
        <summary>Lernkonto erstellen</summary>
        <form method="post" autocomplete="off">
          <?= hiddenToken() ?>
          <label>Name oder Spitzname<input name="name" maxlength="40" required></label>
          <label>PIN mit 4 bis 8 Ziffern<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="new-password"></label>
          <?php factorChoices(DEFAULT_REWARD_FACTOR) ?>
          <button class="primary">Konto erstellen</button>
        </form>
      </details>
    </section>
    <?php if ($users):
        $total = $report['current']['all'];
        $prior = $report['previous']['all'];
        $last = $user['last_day'];
        ?>
      <div class="report">
        <section class="card activity">
          <div class="who">
            <h2><?= html($user['name']) ?></h2>
            <span><?= $report['start']->format('d.m.') ?> – <?= $today->format('d.m.Y') ?></span>
          </div>
          <p>An <?= $report['active'] ?> von <?= $days ?> Tagen aktiv
            <?php if ($last): ?> · Zuletzt geübt am <?= (new DateTimeImmutable($last))->format('d.m.Y') ?><?php endif ?>
          </p>
          <a class="settings-link" href="#settings">Münzfaktor <?= $report['factor'] ?>× ändern</a>
          <div class="metrics">
            <div>Aufgaben<b><?= $total->total ?></b><small>Vorher <?= $prior->total ?></small></div>
            <div>Auf Anhieb<b><?= $total->rate() ?></b><small>Vorher <?= $prior->rate() ?></small></div>
            <div>Verdient<b><span class="taler" aria-label="Münzen"></span><?= $total->coins ?></b><small>Vorher <?= $prior->coins ?></small></div>
          </div>
          <?php activityChart($report, $days) ?>
        </section>
        <div class="subjects-grid">
          <?php foreach (SUBJECTS as $key => $title) subjectCard($report, $key, $title); ?>
        </div>
        <p class="notes">«Vorher» zeigt die <?= $days ?> Tage vor diesem Zeitraum. «Auf Anhieb» zählt beim ersten Versuch richtige Antworten.
          Aufgedeckte Lösungen zählen als Fehlversuche. Skizzen zählen nur bei Aufgaben und Münzen.</p>
      </div>
      <section class="card settings" id="settings">
        <h2>Münzen für <?= html($user['name']) ?></h2>
        <p>Guthaben <b><span class="taler" aria-hidden="true"></span> <?= $report['balance'] ?></b></p>
        <form method="post">
          <?= hiddenToken() ?>
          <?php factorChoices($report['factor']) ?>
          <button class="primary" name="rewards" value="<?= $child ?>">Faktor speichern</button>
        </form>
        <details <?= $error && isset($_POST['reset']) ? 'open' : '' ?>>
          <summary>PIN ändern</summary>
          <form method="post">
            <?= hiddenToken() ?>
            <label>Neue PIN mit 4 bis 8 Ziffern<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="new-password"></label>
            <button class="link-button" name="reset" value="<?= $child ?>">PIN speichern</button>
          </form>
        </details>
      </section>
    <?php else: ?>
      <section class="card welcome">
        <h2>Das erste Lernkonto</h2>
        <p>Lege einen Namen und eine PIN fest. Damit kann dein Kind auf jedem Gerät üben. Hier siehst du danach die Aufgaben, Ergebnisse und verdienten Münzen beider Fächer.</p>
      </section>
    <?php endif ?>
  </div>
</main>
</body>
</html>
