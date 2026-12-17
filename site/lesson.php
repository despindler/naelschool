<?php
declare(strict_types=1);

function packagedLesson(): array
{
    $read = static fn(string $name): array => json_decode(
        file_get_contents(__DIR__ . '/lessons/' . $name . '.json'), true, 32, JSON_THROW_ON_ERROR
    );
    return $read('maison') + ['tasks' => $read('tasks')];
}

function databaseLesson(PDO $db): array
{
    $query = $db->prepare('SELECT s.code AS subject, s.name AS subject_name, u.language_code AS language,
            u.translation_language, u.code AS unit, u.title
        FROM units u JOIN subjects s ON s.code = u.subject_code
        WHERE s.code = ? AND u.code = ?');
    $scope = ['french', 'maison'];
    $query->execute($scope);
    $lesson = $query->fetch(PDO::FETCH_ASSOC);
    if (!$lesson) {
        throw new RuntimeException('Missing unit');
    }
    $words = $db->prepare('SELECT word_key, book, goal, expression, translation FROM vocabulary
        WHERE subject_code = ? AND unit_code = ? ORDER BY position_no');
    $words->execute($scope);
    $groups = [];
    foreach ($words->fetchAll(PDO::FETCH_ASSOC) as $word) {
        $key = $word['book'] . '-' . $word['goal'];
        $groups[$key] ??= ['book' => $word['book'], 'goal' => (int) $word['goal']];
        $groups[$key]['items'][$word['word_key']] = [$word['expression'], $word['translation']];
    }
    $lesson['groups'] = array_values($groups);
    $tasks = $db->prepare('SELECT payload FROM exercises
        WHERE subject_code = ? AND unit_code = ? AND kind = ? ORDER BY position_no');
    $tasks->execute([...$scope, 'placement']);
    foreach ($tasks->fetchAll(PDO::FETCH_COLUMN) as $task) {
        $lesson['tasks'][] = json_decode($task, true, 16, JSON_THROW_ON_ERROR);
    }
    if (!$groups || empty($lesson['tasks'])) {
        throw new RuntimeException('Missing lesson content');
    }
    return $lesson;
}

function loadLesson(?array $settings): array
{
    if ($settings === null) {
        return packagedLesson();
    }
    $db = new PDO($settings['dsn'], $settings['user'], $settings['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 3,
    ]);
    return databaseLesson($db);
}

/** Build both the audio script and review hints from each answer key. */
function phrases(array $task): array
{
    $floors = [
        -1 => ['Au sous-sol', 'Im Untergeschoss'],
        0 => ['Au rez-de-chaussée', 'Im Erdgeschoss'],
        1 => ['Au premier étage', 'Im ersten Stock'],
        2 => ['Au deuxième étage', 'Im zweiten Stock'],
        3 => ['Au troisième étage', 'Im dritten Stock'],
    ];
    $sides = ['left' => ['à gauche', 'links'], 'right' => ['à droite', 'rechts']];
    $items = [
        'chaise' => ['une chaise', 'ein Stuhl'],
        'plante' => ['une plante', 'eine Pflanze'],
        'fauteuil' => ['un fauteuil', 'ein Sessel'],
        'corbeille' => ['une corbeille à papier', 'ein Papierkorb'],
        'lampe' => ['une lampe', 'eine Lampe'],
        'tapis' => ['un tapis', 'ein Teppich'],
    ];
    $anchors = [
        'armoire' => ['de l’armoire', 'dem Schrank'],
        'etagere' => ['de l’étagère', 'dem Gestell'],
        'lampe' => ['de la lampe', 'der Lampe'],
        'piano' => ['du piano', 'dem Klavier'],
        'lit' => ['du lit', 'dem Bett'],
        'fauteuil' => ['du fauteuil', 'dem Sessel'],
        'commode' => ['de la commode', 'der Kommode'],
        'table' => ['de la table', 'dem Tisch'],
    ];
    $side = $sides[$task['room']];
    $anchor = $anchors[$task['anchor']] ?? null;
    $relation = match ($task['place']) {
        'next' => ['à côté ' . $anchor[0], 'neben ' . $anchor[1]],
        'left' => ['à gauche ' . $anchor[0], 'links von ' . $anchor[1]],
        'right' => ['à droite ' . $anchor[0], 'rechts von ' . $anchor[1]],
        'on' => ['sur la table', 'auf dem Tisch'],
        'under' => ['sous la table', 'unter dem Tisch'],
        'between' => ['entre le lit et l’armoire', 'zwischen dem Bett und dem Schrank'],
    };
    return [
        'floor' => $floors[$task['floor']],
        'room' => ['dans la chambre ' . $side[0], 'im Zimmer ' . $side[1]],
        'item' => $items[$task['item']],
        'place' => $relation,
    ];
}

function sentence(array $parts): string
{
    return $parts['floor'][0] . ', ' . $parts['room'][0] . ', il y a ' .
        $parts['item'][0] . ' ' . $parts['place'][0] . '.';
}
