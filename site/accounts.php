<?php
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/config.php';

function unavailable(Throwable $e): never
{
    error_log('Lernhaus profiles unavailable (' . get_class($e) . ', ' . $e->getCode() . ')');
    http_response_code(503);
    exit('Das Lernhaus ist gerade nicht erreichbar. Bitte Datenbank und Konfiguration prüfen.');
}

function accounts(bool $allowPreview = false): ?PDO
{
    header('Cache-Control: no-store');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: same-origin');
    $settings = appSettings();
    $db = $settings['db'];
    $local = in_array($_SERVER['REMOTE_ADDR'], ['127.0.0.1', '::1'], true)
        && preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/D', $_SERVER['HTTP_HOST'] ?? '');
    $preview = $local && PHP_SAPI === 'cli-server' && !in_array('mysql', PDO::getAvailableDrivers(), true);
    if ($allowPreview && $settings['parent'] === '' && (!$db || $preview)) {
        return null;
    }
    if (!$db) {
        http_response_code(503);
        exit('Für Lernkonten bitte zuerst MySQL einrichten.');
    }
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    if (!$secure && !$local) {
        http_response_code(403);
        exit('Bitte öffne das Lernhaus über HTTPS.');
    }
    session_name('lernhaus');
    session_start([
        'use_strict_mode' => 1, 'use_only_cookies' => 1, 'cookie_httponly' => 1,
        'cookie_secure' => $secure, 'cookie_samesite' => 'Lax',
    ]);
    $_SESSION['token'] ??= bin2hex(random_bytes(32));
    return new PDO($db['dsn'], $db['user'], $db['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_TIMEOUT => 3,
    ]);
}

function redirectTo(string $url): never
{
    header('Location: ' . $url, true, 303);
    exit;
}

function html(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function hiddenToken(): string
{
    return '<input type="hidden" name="token" value="' . $_SESSION['token'] . '">';
}

function checkToken(mixed $token): void
{
    if (!is_string($token) || !hash_equals($_SESSION['token'], $token)) {
        http_response_code(403);
        exit('Bitte lade die Seite neu.');
    }
}

function signIn(array $identity): void
{
    session_regenerate_id(true);
    $_SESSION = ['token' => bin2hex(random_bytes(32))] + $identity;
}

// Bound guesses across browser sessions. Store only a short-lived digest of each bucket.
function verifyLogin(PDO $db, string $role, callable $verify, string $learner = ''): ?bool
{
    $db->exec('DELETE FROM login_limits WHERE expires <= UNIX_TIMESTAMP()');
    $buckets = [$role . ':' . $_SERVER['REMOTE_ADDR'] => 15];
    if ($role === 'learner') {
        $buckets['learner:' . $learner] = 10;
    }
    $add = $db->prepare('INSERT INTO login_limits VALUES (?, UNIX_TIMESTAMP() + 600, 1)
        ON DUPLICATE KEY UPDATE attempts = attempts + 1');
    $count = $db->prepare('SELECT attempts FROM login_limits WHERE bucket = ?');
    foreach ($buckets as $key => $limit) {
        $params = [hash('sha256', $key)];
        $add->execute($params);
        $count->execute($params);
        if ($count->fetchColumn() > $limit) {
            http_response_code(429);
            return null;
        }
    }
    if (!$verify()) {
        return false;
    }
    // Successful sign-ins should not use up the family's allowance.
    $success = $db->prepare('UPDATE login_limits SET attempts = attempts - 1 WHERE bucket = ? AND attempts > 0');
    foreach (array_keys($buckets) as $key) {
        $success->execute([hash('sha256', $key)]);
    }
    return true;
}

function currentLearner(PDO $db, bool $lock = false): ?array
{
    if (!isset($_SESSION['learner'])) {
        return null;
    }
    $query = $db->prepare('SELECT id, name, progress, revision FROM learners
        WHERE id = ? AND pin_version = ?' . ($lock ? ' FOR UPDATE' : ''));
    $query->execute([$_SESSION['learner'], $_SESSION['version']]);
    return $query->fetch(PDO::FETCH_ASSOC) ?: null;
}

function learnerProfile(string $subject): ?array
{
    try {
        $db = accounts(true);
        if (!$db) {
            return null;
        }
        $row = currentLearner($db);
        if (!$row) {
            redirectTo('konto.php?fach=' . $subject);
        }
        return [
            'name' => $row['name'], 'token' => $_SESSION['token'], 'revision' => $row['revision'],
            'data' => json_decode($row['progress'] ?? '{}', false, 32, JSON_THROW_ON_ERROR),
        ];
    } catch (Throwable $e) {
        unavailable($e);
    }
}

function accountHead(string $title, string $base, bool $dashboard = false): void
{
    ?>
<!doctype html>
<html lang="de-CH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title><?= html($title) ?> · Lernhaus</title>
  <link rel="icon" href="<?= $base ?>assets/logo.svg">
  <link rel="stylesheet" href="<?= $base ?>assets/style.css">
  <?php if ($dashboard): ?><link rel="stylesheet" href="<?= $base ?>assets/manage.css"><?php endif ?>
</head>
    <?php
}

function accountHeader(string $title, string $base = ''): void
{
    accountHead($title, $base);
    ?>
<body class="accounts">
<main class="card">
  <a class="brand" href="<?= $base ?>./"><img width="44" height="44" src="<?= $base ?>assets/logo.svg" alt="">Lernhaus</a>
  <h1><?= html($title) ?></h1>
    <?php
}
