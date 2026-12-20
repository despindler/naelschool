<?php
declare(strict_types=1);
require __DIR__ . '/accounts.php';
require __DIR__ . '/state.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
    http_response_code(405);
    exit('{"error":"POST_REQUIRED"}');
}
try {
    $db = accounts();
    checkToken($_SERVER['HTTP_X_LERNHAUS_TOKEN'] ?? '');
    $event = json_decode(file_get_contents('php://input', false, null, 0, 65537), true, 16, JSON_THROW_ON_ERROR);
    valid(is_array($event));
    // Lock before reading. Another device may have spent coins or finished a round.
    $db->beginTransaction();
    $row = currentLearner($db, true);
    if (!$row) {
        $db->rollBack();
        http_response_code(401);
        exit('{"error":"SIGN_IN"}');
    }
    $state = json_decode($row['progress'] ?? '{}', true, 32, JSON_THROW_ON_ERROR);
    $result = null;
    if (($event['action'] ?? null) !== 'read') {
        $result = applyEvent($db, $row, $state, $event);
        $json = json_encode($state, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
        $db->prepare('UPDATE learners SET progress = ?, revision = revision + 1 WHERE id = ?')
            ->execute([$json, $row['id']]);
        ++$row['revision'];
    }
    $db->commit();
    echo json_encode(['data'=>$state, 'result'=>$result, 'revision'=>$row['revision']], JSON_THROW_ON_ERROR);
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    if ($e instanceof InvalidArgumentException || $e instanceof JsonException) {
        http_response_code(400);
        exit('{"error":"INVALID_EVENT"}');
    }
    error_log('Lernhaus save failed (' . get_class($e) . ', ' . $e->getCode() . ')');
    http_response_code(503);
    echo '{"error":"SAVE_FAILED"}';
}
