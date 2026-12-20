<?php
if (!isset($subject)) {
    http_response_code(404);
    exit;
}
?>
<div class="subjects" role="navigation" aria-label="Schulfächer">
  <a href="./" <?= $subject === 'fr' ? 'aria-current="true"' : '' ?>><span class="flag" aria-hidden="true"></span>Französisch</a>
  <a href="mathe.php" <?= $subject === 'math' ? 'aria-current="true"' : '' ?>>
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h8M6 2v8m8-4h8M3 15l6 6m0-6-6 6m11-5h8m-8 4h8"/></svg>Mathematik
  </a>
  <a href="angeln.php" <?= $subject === 'fish' ? 'aria-current="true"' : '' ?>>
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12Q14 1 23 12Q14 23 6 12L1 17V7Z"/><circle cx="17" cy="11" r=".6"/></svg>Angeln
  </a>
</div>
<a class="purse" href="angeln.php#shop" aria-label="Angelladen öffnen"><span class="taler" aria-hidden="true"></span><span id="balance">0</span></a>
<div id="coin-message" role="status" hidden></div>
