<?php
declare(strict_types=1);
ini_set('display_errors', '0');
require __DIR__ . '/config.php';
require __DIR__ . '/openai.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        header('Allow: POST');
        throw new PracticeError('POST_REQUIRED', 405);
    }
    if (trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]) !== 'application/json'
        || ($_SERVER['HTTP_X_LERNHAUS'] ?? '') !== '1') {
        throw new PracticeError('INVALID_REQUEST', 400);
    }
    $raw = file_get_contents('php://input', false, null, 0, 6145);
    if (strlen($raw) > 6144) {
        throw new PracticeError('REQUEST_TOO_LARGE', 413);
    }
    $body = json_decode($raw, true, 5);
    if (!is_array($body)) {
        throw new PracticeError('INVALID_REQUEST', 422);
    }
    $result = runPractice(appSettings()['ai'], $body, 'sendOpenAI');
    echo json_encode(['ok' => true] + $result, JSON_THROW_ON_ERROR);
} catch (PracticeError $error) {
    http_response_code($error->getCode());
    echo json_encode(['ok' => false, 'error_code' => $error->getMessage()]);
} catch (Throwable $error) {
    error_log('Lernhaus practice error (' . get_class($error) . ')');
    http_response_code(503);
    echo '{"ok":false,"error_code":"AI_UNAVAILABLE"}';
}
