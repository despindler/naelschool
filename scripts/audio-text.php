<?php
declare(strict_types=1);
require __DIR__ . '/../site/practice.php';

$lesson = packagedLesson();
$texts = [];
foreach ($lesson['groups'] as $group) {
    foreach ($group['items'] as $key => [$fr]) {
        $texts[$key] = match ($key) {
            'toilettes' => 'Les toilettes, le double vé cé.',
            'sejour' => 'Le séjour, le salon.',
            'entre' => 'Entre, et.',
            default => $fr,
        };
    }
}
foreach ($lesson['tasks'] as $task) {
    $texts['task-' . $task['id']] = sentence(phrases($task));
}
foreach (practiceCatalog() as $task) {
    $texts[$task['clip']] = $task['text'];
}
echo json_encode($texts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . PHP_EOL;
