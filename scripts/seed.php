<?php
declare(strict_types=1);
require __DIR__ . '/../site/lesson.php';

function sqlValue(string|int $value): string
{
    if (is_int($value)) {
        return (string) $value;
    }
    if (str_contains($value, "\\") || str_contains($value, "\0")) {
        throw new InvalidArgumentException('Unexpected escape in lesson');
    }
    return "'" . str_replace("'", "''", $value) . "'";
}

// Re-importing the seed keeps any existing teacher edits.
function insertRows(string $table, string $fields, string $key, array $rows): string
{
    $tuples = array_map(static fn(array $row) => '    (' . implode(', ', array_map('sqlValue', $row)) . ')', $rows);
    return "INSERT INTO $table ($fields) VALUES\n" . implode(",\n", $tuples)
        . "\nON DUPLICATE KEY UPDATE $key = $key;\n\n";
}

$lesson = packagedLesson();
$scope = [$lesson['subject'], $lesson['unit']];
$sql = "-- Generated with php scripts/seed.php. Import after schema.sql.\nSET NAMES utf8mb4;\nSTART TRANSACTION;\n\n";
$sql .= insertRows('subjects', 'code, name', 'code', [[$lesson['subject'], $lesson['subject_name']]]);
$sql .= insertRows('units', 'subject_code, code, title, language_code, translation_language', 'code', [
    [...$scope, $lesson['title'], $lesson['language'], $lesson['translation_language']]
]);
$words = [];
foreach ($lesson['groups'] as $group) {
    foreach ($group['items'] as $key => [$fr, $de]) {
        $words[] = [...$scope, $key, $group['book'], $group['goal'], count($words) + 1, $fr, $de];
    }
}
$sql .= insertRows('vocabulary', 'subject_code, unit_code, word_key, book, goal, position_no, expression, translation',
    'word_key', $words);
$tasks = [];
foreach ($lesson['tasks'] as $task) {
    $payload = json_encode($task, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    $tasks[] = [...$scope, 'placement', $task['id'], count($tasks) + 1, $payload];
}
$sql .= insertRows('exercises', 'subject_code, unit_code, kind, exercise_key, position_no, payload', 'exercise_key', $tasks);
$sql .= "COMMIT;\n";
$path = __DIR__ . '/../database/seed.sql';
if (in_array('--check', $argv, true)) {
    exit(str_replace("\r\n", "\n", file_get_contents($path)) === $sql ? 0 : 1);
}
if (file_put_contents($path, $sql) === false) {
    exit(1);
}
