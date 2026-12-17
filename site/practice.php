<?php
declare(strict_types=1);
require_once __DIR__ . '/lesson.php';

/** Every combination has a complete local recording. IDs also seed the furniture layout. */
function practiceCatalog(): array
{
    $patterns = packagedLesson()['tasks'];
    $contrasts = [
        [1, 'chaise', 'right'], [1, 'plante', 'left'], [9, 'corbeille', 'on'],
        [2, 'fauteuil', 'right'], [12, 'chaise', 'right'],
    ];
    foreach ($contrasts as [$source, $item, $place]) {
        $patterns[] = ['item' => $item, 'place' => $place] + $patterns[$source];
    }
    $catalog = [];
    foreach ($patterns as $i => $pattern) {
        for ($room = 0; $room < 10; $room++) {
            $id = 100 + 10 * $i + $room;
            $floor = intdiv($room, 2) - 1;
            $side = $room % 2 ? 'right' : 'left';
            $original = $i < 15 && $floor === $pattern['floor'] && $side === $pattern['room'];
            $task = [
                'id' => (string) $id, 'floor' => $floor, 'room' => $side,
                'clip' => $original ? 'task-' . $pattern['id'] : 'mix-' . $id,
            ] + $pattern;
            $parts = phrases($task);
            $catalog[$id] = $task + ['parts' => $parts, 'text' => sentence($parts)];
        }
    }
    return $catalog;
}
