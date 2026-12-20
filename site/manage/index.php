<?php
declare(strict_types=1);
require dirname(__DIR__) . '/accounts.php';
require dirname(__DIR__) . '/state.php';
require __DIR__ . '/dashboard.php';

function manageLink(int $id, int $days): string
{
    return './?child=' . $id . '&days=' . $days;
}

function childId(mixed $id): int
{
    return (int)filter_var($id, FILTER_VALIDATE_INT, ['options'=>['min_range'=>1]]);
}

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
    $child = childId($_GET['child'] ?? null);
    $days = ($_GET['days'] ?? '') === '30' ? 30 : 7;
    $creating = false;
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
            $factor = filter_var($_POST['factor'] ?? DEFAULT_REWARD_FACTOR, FILTER_VALIDATE_INT);
            $reset = isset($_POST['reset']);
            $saving = isset($_POST['rewards']);
            $creating = !$reset && !$saving;
            if (!$creating) {
                $child = childId($_POST['rewards'] ?? $_POST['reset']);
            }
            if (($saving && !isset($_POST['factor'])) || !in_array($factor, REWARD_FACTORS, true)) {
                $error = 'Bitte einen gültigen Münzfaktor wählen.';
            } elseif ($saving) {
                // Patch only this setting in the latest row, even during play on another device.
                $update = $db->prepare("UPDATE learners SET
                    progress = JSON_SET(COALESCE(progress, JSON_OBJECT()), '$.rewardFactor', CAST(? AS UNSIGNED)),
                    revision = revision + 1 WHERE id = ?");
                $update->execute([$factor, $child]);
                if (!$update->rowCount()) {
                    $error = 'Unbekanntes Konto.';
                } else {
                    $_SESSION['message'] = 'Münzfaktor gespeichert. Ab der nächsten Aufgabe gilt ' . $factor . '×.';
                }
            } elseif (!is_string($pin) || !preg_match('/^[0-9]{4,8}$/D', $pin)) {
                $error = 'Die PIN muss aus 4 bis 8 Ziffern bestehen.';
            } elseif ($reset) {
                $update = $db->prepare('UPDATE learners SET pin_hash = ?, pin_version = pin_version + 1 WHERE id = ?');
                $update->execute([password_hash($pin, PASSWORD_DEFAULT), $child]);
                if (!$update->rowCount()) {
                    $error = 'Unbekanntes Konto.';
                } else {
                    $_SESSION['message'] = 'PIN geändert. Bitte auf allen Geräten neu anmelden.';
                }
            } elseif (!preg_match("/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'-]{0,39}$/uD", $name)) {
                $error = 'Bitte einen Namen mit 1 bis 40 Zeichen eingeben.';
            } else {
                try {
                    $insert = $db->prepare('INSERT INTO learners (name, pin_hash, progress) VALUES (?, ?, ?)');
                    $insert->execute([$name, password_hash($pin, PASSWORD_DEFAULT),
                        json_encode(['rewardFactor'=>$factor], JSON_THROW_ON_ERROR)]);
                    $child = (int)$db->lastInsertId();
                    $_SESSION['message'] = 'Lernkonto für ' . $name . ' erstellt.';
                } catch (PDOException $e) {
                    if (($e->errorInfo[1] ?? null) !== 1062) {
                        throw $e;
                    }
                    $error = 'Dieser Name ist bereits vergeben.';
                }
            }
            if (!$error) {
                redirectTo(manageLink($child, $days));
            }
        }
    }
    if ($parent) {
        $today = new DateTimeImmutable(practiceDay());
        $users = familyAccounts($db, $today->format('Y-m-d'));
        if ($users) {
            if (!isset($users[$child])) {
                $child = array_key_first($users);
            }
            $user = $users[$child];
            $report = learnerDashboard($db, $child, $today, $days);
        }
    }
} catch (Throwable $e) {
    unavailable($e);
}
if ($parent) {
    require __DIR__ . '/overview.php';
    exit;
}
accountHeader('Für Eltern', '../');
?>
  <?php if ($error): ?><p class="problem" role="alert"><?= html($error) ?></p><?php endif ?>
  <form method="post">
    <?= hiddenToken() ?>
    <label>Elterncode<input name="code" type="password" autocomplete="current-password" required></label>
    <button class="primary">Verwaltung öffnen</button>
  </form>
  <a class="link-button" href="../konto.php">Zur Anmeldung</a>
</main>
</body>
</html>
