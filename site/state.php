<?php
declare(strict_types=1);

// Game data mirrored by fishing/tackle.js. tests/fishing.mjs checks parity.
const SHOP = [
    'rod' => ['bach'=>0, 'light'=>25, 'spin'=>55, 'summit'=>95],
    'line' => ['mono'=>0, 'flex'=>15, 'fluoro'=>35, 'braid'=>70],
    'bait' => ['worm'=>0, 'spinner'=>10, 'shad'=>30, 'wobbler'=>50],
    'reel' => ['easy'=>0, 'swift'=>20, 'aqua'=>45, 'turbo'=>80],
];
const EXPEDITIONS = [
    ['boat'=>900, 'oceanKit'=>350, 'sonar'=>650],
    ['snowcat'=>1900, 'drill'=>700, 'thermo'=>1250],
    ['ship'=>4600, 'plasma'=>1500, 'portal'=>3200],
];
const FISH_LENGTHS = [[14,32],[16,40],[20,51],[24,58],[37,79],[30,65],[53,113],[67,149],
    [52,155],[30,96],[89,218],[142,360],[17,38],[25,90],[61,241],[210,510],
    [49,129],[31,83],[320,980],[109,337]];
const STATIONS = ['sum'=>5, 'point'=>5, 'product'=>5, 'tens'=>5, 'estimate'=>5, 'group'=>5, 'tricks'=>6, 'mix'=>7, 'geometry'=>5];
const REWARD_FACTORS = [1, 2, 3, 4, 5];
const DEFAULT_REWARD_FACTOR = 2;

function rewardFactor(array $state): int
{
    return $state['rewardFactor'] ?? DEFAULT_REWARD_FACTOR;
}

function baseReward(string $result, int $level): int
{
    return match ($result) {
        'first' => 5 + $level, 'corrected' => 3 + $level, 'drawing' => 2, 'shown' => 0,
    };
}

function valid(bool $condition): void
{
    if (!$condition) {
        throw new InvalidArgumentException('INVALID_EVENT');
    }
}

function bounded(mixed $n, int $max, int $min = 0): int
{
    valid(is_int($n) && $n >= $min && $n <= $max);
    return $n;
}

function skillsMissed(mixed $row): array
{
    valid(is_array($row) && array_is_list($row) && count($row) <= 4);
    foreach ($row as $value) {
        valid(in_array($value, ['floor', 'room', 'item', 'place'], true));
    }
    return $row;
}

function newWallet(): array
{
    $starter = array_map('array_key_first', SHOP);
    return ['coins'=>0, 'owned'=>array_values($starter), 'equipped'=>$starter, 'catches'=>[]];
}

function equipItem(array &$wallet, string $id, bool $buy): bool
{
    foreach (SHOP + EXPEDITIONS as $slot => $prices) {
        if (!isset($prices[$id])) {
            continue;
        }
        if (!in_array($id, $wallet['owned'], true)) {
            if (!$buy || $wallet['coins'] < $prices[$id]) {
                return false;
            }
            $wallet['coins'] -= $prices[$id];
            $wallet['owned'][] = $id;
        }
        if (is_string($slot)) {
            $wallet['equipped'][$slot] = $id;
        }
        return true;
    }
    return false;
}

function caught(array &$wallet, int $id, int $cm): string
{
    [$min, $max] = FISH_LENGTHS[bounded($id, count(FISH_LENGTHS)-1)];
    bounded($cm, $max, $min);
    if ($id < 8) {
        $rods = array_keys(SHOP['rod']);
        valid((bool)array_intersect($wallet['owned'], array_slice($rods, intdiv($id, 2))));
    } else {
        $kit = array_keys(EXPEDITIONS[intdiv($id-8,4)]);
        $required = array_slice($kit, 0, $id%4 < 2 ? 2 : 3);
        valid(!array_diff($required, $wallet['owned']));
    }
    $old = $wallet['catches'][$id] ?? ['count'=>0, 'best'=>0];
    $wallet['catches'][$id] = ['count'=>$old['count'] + 1, 'best'=>max($cm, $old['best'])];
    return !$old['count'] ? 'Neu im Fangbuch!' : ($cm > $old['best'] ? 'Neuer Rekord!' : 'Petri Heil!');
}

function practiceDay(): string
{
    return (new DateTimeImmutable('now', new DateTimeZone('Europe/Zurich')))->format('Y-m-d');
}

function recordAttempt(PDO $db, int $id, array &$state, array $event, int $level): int
{
    $task = $event['task'] ?? '';
    valid(is_string($task) && strlen($task) <= 255 && preg_match(
        '/^(?:math:(?:sum|product|point|tens|estimate|group|tricks):[0-9. +−:·]+|math:geometry:[0-9-]+|math:paper:(?:[0-9]|1[0-4])|fr:word:[\w-]+|fr:(?:sketch|listen):[^[:cntrl:]]+)$/uD', $task));
    $drawing = str_starts_with($task, 'math:paper:') || str_starts_with($task, 'fr:sketch:');
    $result = $event['result'] ?? '';
    valid(in_array($result, $drawing ? ['drawing'] : ['first','corrected','shown'], true));
    $pay = baseReward($result, $level) * rewardFactor($state);
    $subject = explode(':', $task, 2)[0];
    // Old clients send a bare task. Current clients identify each presentation.
    if (isset($event['attempt'])) {
        valid(is_string($event['attempt']) && preg_match('/^[a-f0-9]{24}$/D', $event['attempt']) === 1);
        $task = $event['attempt'] . '|' . $task;
        valid(strlen($task) <= 255);
    }
    $day = practiceDay();
    $paid = $db->prepare('SELECT 1 FROM learner_attempts WHERE learner_id = ? AND practice_day = ? AND task = ? LIMIT 1');
    $paid->execute([$id, $day, $task]);
    $wallet = &$state['wallet'];
    if ($paid->fetchColumn()) {
        return 0;
    }
    if ((($wallet['day'] ?? '') === $day && in_array($task, $wallet['paid'], true))) {
        $pay = 0;
    }
    unset($paid);
    $insert = $db->prepare('INSERT INTO learner_attempts (learner_id,task,difficulty,result,coins,practice_day) VALUES (?,?,?,?,?,?)');
    $insert->execute([$id, $task, $level, $result, $pay, $day]);
    $wallet['coins'] += $pay;
    if (!$drawing) {
        $key = $subject . $level;
        $recent = $state['results'][$key] ?? [];
        $recent[] = $result === 'first';
        $state['results'][$key] = array_slice($recent, -10);
    }
    return $pay;
}

// A one-time import of pre-account browser data, restricted to an untouched account.
function importBrowser(array $old): array
{
    $state = [];
    foreach (STATIONS as $id => $max) {
        $entry = $old['math'][$id] ?? [];
        $state['math'][$id . '1'] = [
            'best'=>bounded($entry['best'] ?? 0, $max), 'seed'=>bounded($entry['seed'] ?? 0, 999999),
        ];
    }
    $recent = $old['fr']['recent'] ?? [];
    valid(is_array($recent) && array_is_list($recent) && count($recent) <= 10);
    $state['fr'] = ['recent'=>array_map('skillsMissed', $recent), 'seed'=>bounded($old['fr']['seed'] ?? 0, 999999)];
    $data = $old['wallet'] ?? [];
    $wallet = newWallet();
    $wallet['coins'] = bounded($data['coins'] ?? 0, 1000000);
    valid(is_array($data['owned'] ?? []));
    foreach (SHOP + EXPEDITIONS as $slot => $items) {
        foreach ($items as $id => $price) {
            if ($price && in_array($id, $data['owned'] ?? [], true)) {
                $wallet['owned'][] = $id;
                if (is_string($slot) && ($data['equipped'][$slot] ?? '') === $id) {
                    $wallet['equipped'][$slot] = $id;
                }
            }
        }
    }
    foreach (FISH_LENGTHS as $id => [$min, $max]) {
        if ($entry = $data['catches'][$id] ?? null) {
            $wallet['catches'][$id] = ['count'=>bounded($entry['count'] ?? null, 1000000, 1),
                'best'=>bounded($entry['best'] ?? null, $max, $min)];
        }
    }
    $today = practiceDay();
    if (($data['day'] ?? '') === (new DateTimeImmutable($today))->format('D M d Y')) {
        $paid = $data['paid'] ?? [];
        valid(is_array($paid) && array_is_list($paid));
        foreach ($paid as $task) {
            valid(is_string($task) && strlen($task) <= 255);
        }
        $wallet += ['day'=>$today, 'paid'=>$paid];
    }
    $state['wallet'] = $wallet;
    return $state;
}

function applyEvent(PDO $db, array $row, array &$state, array $event): mixed
{
    $level = bounded($event['level'] ?? 1, 4);
    $action = $event['action'] ?? '';
    if ($action === 'import') {
        // Parent settings can predate first sign-in. Every learner write creates a wallet.
        valid(!array_diff_key($state, ['rewardFactor'=>true]) && is_array($event['old'] ?? null));
        $state += importBrowser($event['old']);
        return true;
    }
    $state['wallet'] ??= newWallet();
    switch ($action) {
        case 'continuous':
            $subject = $event['subject'] ?? '';
            valid(in_array($subject, ['fr','math'], true) && is_bool($event['enabled'] ?? null));
            $state['continuous'][$subject] = $event['enabled'];
            break;
        case 'level':
            $subject = $event['subject'] ?? '';
            valid(in_array($subject, ['fr','math'], true));
            $state['levels'][$subject] = $level;
            break;
        case 'start':
        case 'score':
            $id = $event['station'] ?? '';
            valid(is_string($id) && isset(STATIONS[$id]));
            $key = $id . $level;
            $entry = $state['math'][$key] ?? ['best'=>0, 'seed'=>0];
            if ($action === 'score') {
                $entry['best'] = max($entry['best'], bounded($event['best'] ?? null, STATIONS[$id]));
            } else {
                $entry['seed'] = $entry['seed'] + 1;
            }
            $state['math'][$key] = $entry;
            break;
        case 'clearMath':
            foreach (STATIONS as $id => $max) {
                unset($state['math'][$id . $level]);
            }
            unset($state['results']['math' . $level]);
            break;
        case 'remember':
            $recent = $state['fr']['recent'] ?? [];
            $recent[] = skillsMissed($event['missed'] ?? null);
            $state['fr']['recent'] = array_slice($recent, -10);
            break;
        case 'resetFrench':
            $state['fr'] = [];
            foreach (range(0, 4) as $n) {
                unset($state['results']['fr' . $n]);
            }
            break;
        case 'advance':
            $key = $event['key'] ?? '';
            valid(is_string($key) && preg_match('/^(seed|words[0-6]|book|drawing)$/D', $key));
            $state['fr'][$key] = (($state['fr'][$key] ?? 0) + 1) % 1000000;
            break;
        case 'attempt':
            return recordAttempt($db, (int)$row['id'], $state, $event, $level);
        case 'equip':
            valid(is_string($event['item'] ?? null));
            return equipItem($state['wallet'], $event['item'], ($event['buy'] ?? false) === true);
        case 'catch':
            return caught($state['wallet'], bounded($event['id'] ?? null, count(FISH_LENGTHS)-1), bounded($event['cm'] ?? null, 980));
        default:
            throw new InvalidArgumentException('INVALID_ACTION');
    }
    return true;
}
