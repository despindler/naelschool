<?php
if (!isset($subject)) {
    http_response_code(404);
    exit;
}
?>
<script id="profile-data" type="application/json"><?= json_encode(['subject'=>$subject, 'account'=>$profile], JSON_THROW_ON_ERROR | JSON_HEX_TAG) ?></script>
<section class="wrap profile-bar" aria-label="Lernkonto und Stufe">
  <?php if ($subject !== 'fish'): ?>
    <div class="levels" role="group" aria-label="Schwierigkeit">
      <?php foreach (['Leicht','Mittel','Schwer','Profi','Meister'] as $i => $level): ?>
        <button disabled data-level="<?= $i ?>"><?= $level ?></button>
      <?php endforeach ?>
    </div>
    <span id="level-info" role="status"></span>
    <label class="continuous" title="Automatisch weitermachen und ab 80 % gleich richtig aufsteigen">
      <input id="endless" type="checkbox" disabled> Endlos
    </label>
  <?php endif ?>
  <?php if ($profile): ?>
    <form id="account" action="konto.php" method="post">
      <?= hiddenToken() ?>
      <strong><?= html($profile['name']) ?></strong>
      <span id="sync" role="status"></span>
      <input type="hidden" name="logout" value="1">
      <button class="link-button">Abmelden</button>
    </form>
  <?php else: ?>
    <small>Ohne Konto · nur auf diesem Gerät</small>
  <?php endif ?>
</section>
<div id="save-error" role="alert" hidden></div>
