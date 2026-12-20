<?php
declare(strict_types=1);
require dirname(__DIR__) . '/accounts.php';
try {
    $db = accounts();
    $code = appSettings()['parent'];
    if ($code === '') {
        http_response_code(503);
        exit('Die Elternverwaltung ist ausgeschaltet. Bitte PARENT_ACCESS_CODE in .env setzen.');
    }
    $signature = hash('sha256', $code);
    $parent = ($_SESSION['parent'] ?? '') === $signature && ($_SESSION['expires'] ?? 0) > time();
    $message = $parent ? ($_SESSION['message'] ?? '') : '';
    unset($_SESSION['message']);
    $error = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        checkToken($_POST['token'] ?? null);
        if (isset($_POST['logout'])) {
            signIn([]);
            redirectTo('../konto.php');
        }
        if (!$parent) {
            $ok = verifyLogin($db, 'parent', static fn() => is_string($_POST['code'] ?? null)
                && hash_equals($code, $_POST['code']));
            if ($ok === null) {
                $error = 'Zu viele Versuche. Bitte zehn Minuten warten.';
            } elseif ($ok) {
                signIn(['parent' => $signature, 'expires' => time() + 900]);
                redirectTo('./');
            } else {
                $error = 'Bitte den Elterncode prüfen.';
            }
        } else {
            $name = is_string($_POST['name'] ?? null) ? trim($_POST['name']) : '';
            $pin = $_POST['pin'] ?? '';
            if (!is_string($pin) || !preg_match('/^[0-9]{4,8}$/D', $pin)) {
                $error = 'Die PIN muss aus 4 bis 8 Ziffern bestehen.';
            } elseif (isset($_POST['reset'])) {
                $update = $db->prepare('UPDATE learners SET pin_hash = ?, pin_version = pin_version + 1 WHERE id = ?');
                $update->execute([password_hash($pin, PASSWORD_DEFAULT), (int) $_POST['reset']]);
                if (!$update->rowCount()) {
                    $error = 'Unbekanntes Konto.';
                } else {
                    $_SESSION['message'] = 'PIN geändert. Bitte auf allen Geräten neu anmelden.';
                }
            } elseif (!preg_match("/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'-]{0,39}$/uD", $name)) {
                $error = 'Bitte einen Namen mit 1 bis 40 Zeichen eingeben.';
            } else {
                try {
                    $insert = $db->prepare('INSERT INTO learners (name, pin_hash) VALUES (?, ?)');
                    $insert->execute([$name, password_hash($pin, PASSWORD_DEFAULT)]);
                    $_SESSION['message'] = 'Lernkonto für ' . $name . ' erstellt.';
                } catch (PDOException $e) {
                    if (($e->errorInfo[1] ?? null) !== 1062) {
                        throw $e;
                    }
                    $error = 'Dieser Name ist bereits vergeben.';
                }
            }
            if (!$error) {
                redirectTo('./');
            }
        }
    }
    $users = $parent ? $db->query('SELECT id, name FROM learners ORDER BY name')->fetchAll(PDO::FETCH_ASSOC) : [];
} catch (Throwable $e) {
    unavailable($e);
}
accountHeader('Für Eltern', '../');
?>
  <?php if ($error): ?><p class="problem" role="alert"><?= html($error) ?></p><?php endif ?>
  <?php if ($message): ?><p role="status"><?= html($message) ?></p><?php endif ?>
  <?php if (!$parent): ?>
    <form method="post">
      <?= hiddenToken() ?>
      <label>Elterncode<input name="code" type="password" autocomplete="current-password" required></label>
      <button class="primary">Verwaltung öffnen</button>
    </form>
    <a class="link-button" href="../konto.php">Zur Anmeldung</a>
  <?php else: ?>
    <form method="post" autocomplete="off">
      <?= hiddenToken() ?>
      <h2>Lernkonto erstellen</h2>
      <label>Name oder Spitzname<input name="name" maxlength="40" required></label>
      <label>PIN mit 4 bis 8 Ziffern<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="new-password"></label>
      <button class="primary">Konto erstellen</button>
    </form>
    <h2>Lernkonten · <?= count($users) ?></h2>
    <?php foreach ($users as $user): ?>
      <details>
        <summary><?= html($user['name']) ?></summary>
        <form method="post">
          <?= hiddenToken() ?>
          <label>Neue PIN mit 4 bis 8 Ziffern<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="new-password"></label>
          <button class="link-button" name="reset" value="<?= $user['id'] ?>">PIN ändern</button>
        </form>
      </details>
    <?php endforeach ?>
    <form method="post"><?= hiddenToken() ?><button class="link-button" name="logout">Abmelden und zum Lernen wechseln</button></form>
  <?php endif ?>
</main>
</body>
</html>
