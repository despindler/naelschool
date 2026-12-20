<?php
declare(strict_types=1);
require __DIR__ . '/accounts.php';
try {
    $db = accounts();
    $error = '';
    $target = ['fr' => './', 'math' => 'mathe.php', 'fish' => 'angeln.php'][$_GET['fach'] ?? 'fr'] ?? './';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        checkToken($_POST['token'] ?? null);
        if (isset($_POST['logout'])) {
            signIn([]);
            redirectTo('konto.php');
        }
        $name = is_string($_POST['name'] ?? null) ? trim($_POST['name']) : '';
        $pin = $_POST['pin'] ?? '';
        $find = $db->prepare('SELECT id, pin_hash, pin_version FROM learners WHERE name = ?');
        $find->execute([strlen($name) <= 160 && preg_match('//u', $name) ? $name : '']);
        $row = $find->fetch(PDO::FETCH_ASSOC);
        // Also verify a dummy hash for unknown names.
        $hash = $row['pin_hash'] ?? '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
        $ok = verifyLogin($db, 'learner', static fn() => is_string($pin)
            && preg_match('/^[0-9]{4,8}$/D', $pin) && password_verify($pin, $hash) && $row,
            (string) ($row['id'] ?? 'unknown'));
        if ($ok) {
            signIn(['learner' => $row['id'], 'version' => $row['pin_version']]);
            redirectTo($target);
        }
        $error = $ok === null ? 'Zu viele Versuche. Bitte warte zehn Minuten.' : 'Prüfe bitte deinen Namen und deine PIN.';
    }
    if (currentLearner($db)) {
        redirectTo($target);
    }
} catch (Throwable $e) {
    unavailable($e);
}
accountHeader('Willkommen!');
?>
  <p>Melde dich an, damit deine Sterne, Münzen und Fische auf jedem Gerät dabei sind.</p>
  <?php if ($error): ?><p class="problem" role="alert"><?= html($error) ?></p><?php endif ?>
  <form method="post">
    <?= hiddenToken() ?>
    <label>Dein Name<input name="name" required maxlength="40" autocomplete="username"></label>
    <label>Deine PIN<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" required maxlength="8" autocomplete="current-password"></label>
    <button class="primary">Anmelden</button>
  </form>
  <a class="link-button" href="manage/">Für Eltern · Lernkonten verwalten</a>
</main>
</body>
</html>
