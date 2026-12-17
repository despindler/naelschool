<?php
declare(strict_types=1);
require __DIR__ . '/../site/lesson.php';

function check(bool $valid, string $message): void
{
    if (!$valid) {
        throw new RuntimeException($message);
    }
}

$lesson = packagedLesson();
check(array_map(static fn($g) => count($g['items']), $lesson['groups']) === [15,10,15,5,4,3],
    'Check group sizes against the photos');
$keys = [];
foreach ($lesson['groups'] as $group) {
    foreach ($group['items'] as $key => [$fr, $de]) {
        check($fr !== '' && $de !== '', 'Missing word or translation');
        $keys[] = $key;
    }
}
check(count($lesson['tasks']) === 15, 'Unexpected task count');
foreach ($lesson['tasks'] as $task) {
    $keys[] = 'task-' . $task['id'];
    check(str_ends_with(sentence(phrases($task)), '.'), 'Incomplete task');
}
check(count(array_unique($keys)) === count($keys), 'Duplicate clip id');
foreach ($keys as $key) {
    $clip = __DIR__ . "/../site/assets/audio/$key.mp3";
    check(is_file($clip) && filesize($clip) > 2000, "Missing clip $key");
}
check(sentence(phrases($lesson['tasks'][0])) ===
    'Au deuxième étage, dans la chambre à gauche, il y a une chaise à côté de l’armoire.',
    'The teacher example has changed');
echo "Lesson content and audio files OK\n";
