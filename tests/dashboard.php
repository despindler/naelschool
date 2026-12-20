<?php
declare(strict_types=1);
require __DIR__ . '/../site/state.php';
require __DIR__ . '/../site/manage/dashboard.php';

function check(bool $ok, string $message): void
{
    if (!$ok) {
        throw new RuntimeException($message);
    }
}

check(rewardFactor([]) === 2, 'Existing accounts default to double coins');
check(50 * rewardFactor([]) * baseReward('first', 4) === EXPEDITIONS[0]['boat'], 'Boat cost');
check(baseReward('shown', 4) === 0 && baseReward('drawing', 4) === 2, 'Unscaled awards');

$start = new DateTimeImmutable('2026-03-28', new DateTimeZone('Europe/Zurich'));
$empty = practiceSummary([], $start, 7);
check($empty['active'] === 0 && $empty['current']['all']->rate() === '–', 'No grade without data');
check(array_key_last($empty['daily']) === '2026-04-03', 'Calendar days across daylight saving');

function entry(string $day, string $topic, int $difficulty, string $result, int $n, int $paid): array
{
    return compact('topic', 'difficulty', 'result', 'n', 'paid') + ['practice_day'=>$day];
}

$report = practiceSummary([
    entry('2026-03-21', 'math:sum', 1, 'corrected', 3, 12),
    entry('2026-03-27', 'fr:listen', 1, 'first', 1, 6),
    entry('2026-03-28', 'math:sum', 1, 'first', 2, 12),
    entry('2026-03-28', 'math:sum', 4, 'corrected', 1, 14),
    entry('2026-03-28', 'fr:sketch', 1, 'drawing', 3, 12),
    entry('2026-04-03', 'math:sum', 4, 'shown', 1, 0),
], $start, 7);
$now = $report['current']['all'];
$prior = $report['previous']['all'];
check($prior->total === 4 && $prior->rate() === '25 %', 'Previous period');
check($now->total === 7 && $now->coins === 38, 'Count all tasks and sum actual payouts');
check($now->rate() === '50 %' && $now->graded() === 4, 'Include reveals and exclude sketches');
check($report['current']['fr']->rate() === '–', 'Sketch-only subject');
check($report['active'] === 2 && $report['peak'] === 6 && $report['daily']['2026-03-28']['fr'] === 3, 'Activity');
check($report['topics']['math']['sum'][4]->rate() === '0 %', 'Rates separated by difficulty');
echo "Parent dashboard, prior period, activity, accuracy and historical coins OK\n";
