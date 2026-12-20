<?php
declare(strict_types=1);

const SUBJECTS = ['math'=>'Mathematik', 'fr'=>'Französisch'];
const LEVEL_NAMES = ['Leicht', 'Mittel', 'Schwer', 'Profi', 'Meister'];
const TOPIC_NAMES = [
    'sum'=>'Plus & Minus', 'point'=>'Punkt setzen', 'product'=>'Mal & Geteilt',
    'tens'=>'Zehner & Hunderter', 'estimate'=>'Überschlagen', 'group'=>'Zahlenpaare',
    'tricks'=>'Rechentricks', 'geometry'=>'Zeichenatelier', 'paper'=>'Papieraufgaben',
    'word'=>'Hörquiz', 'listen'=>'Hörtraining', 'sketch'=>'Zeichentest',
];

final class PracticeStats
{
    public int $total = 0;
    public int $first = 0;
    public int $corrected = 0;
    public int $shown = 0;
    public int $drawing = 0;
    public int $coins = 0;

    public function add(string $result, int $count, int $coins): void
    {
        $this->total += $count;
        $this->coins += $coins;
        $this->{$result} += $count;
    }

    public function graded(): int
    {
        return $this->first + $this->corrected + $this->shown;
    }

    public function rate(): string
    {
        return $this->graded() ? round(100 * $this->first / $this->graded()) . ' %' : '–';
    }
}

function familyAccounts(PDO $db, string $today): array
{
    $query = $db->prepare('SELECT id, name,
        (SELECT COUNT(*) FROM learner_attempts WHERE learner_id = learners.id AND practice_day = ?) AS today,
        (SELECT MAX(practice_day) FROM learner_attempts WHERE learner_id = learners.id) AS last_day
        FROM learners ORDER BY name');
    $query->execute([$today]);
    return $query->fetchAll(PDO::FETCH_UNIQUE | PDO::FETCH_ASSOC);
}

function practiceSummary(iterable $rows, DateTimeImmutable $start, int $days): array
{
    $daily = $current = $previous = $topics = [];
    for ($i = 0; $i < $days; ++$i) {
        $daily[$start->modify("+$i days")->format('Y-m-d')] = ['math'=>0, 'fr'=>0];
    }
    foreach (['all', ...array_keys(SUBJECTS)] as $key) {
        $current[$key] = new PracticeStats();
        $previous[$key] = new PracticeStats();
    }
    foreach ($rows as $row) {
        [$subject, $topic] = explode(':', $row['topic'], 2);
        $day = $row['practice_day'];
        $result = $row['result'];
        $count = (int)$row['n'];
        $paid = (int)$row['paid'];
        if (!isset($daily[$day])) {
            $previous['all']->add($result, $count, $paid);
            $previous[$subject]->add($result, $count, $paid);
            continue;
        }
        $current['all']->add($result, $count, $paid);
        $current[$subject]->add($result, $count, $paid);
        $daily[$day][$subject] += $count;
        $level = $row['difficulty'];
        $topics[$subject][$topic][$level] ??= new PracticeStats();
        $topics[$subject][$topic][$level]->add($result, $count, $paid);
    }
    $counts = array_map('array_sum', $daily);
    $active = count(array_filter($counts));
    $peak = max(1, max($counts));
    return compact('daily', 'current', 'previous', 'topics', 'active', 'peak');
}

function learnerDashboard(PDO $db, int $id, DateTimeImmutable $today, int $days): array
{
    $query = $db->prepare('SELECT progress FROM learners WHERE id = ?');
    $query->execute([$id]);
    $state = json_decode($query->fetchColumn() ?? '{}', true, 32, JSON_THROW_ON_ERROR);
    $start = $today->modify('-' . ($days - 1) . ' days');
    $before = $start->modify("-$days days");
    // Take only the subject and activity, stripping the optional presentation ID.
    $query = $db->prepare("SELECT practice_day, SUBSTRING_INDEX(SUBSTRING_INDEX(task, ':', 2), '|', -1) AS topic,
        difficulty, result, COUNT(*) AS n, SUM(coins) AS paid
        FROM learner_attempts WHERE learner_id = ? AND practice_day BETWEEN ? AND ?
        GROUP BY practice_day, topic, difficulty, result ORDER BY topic, difficulty");
    $query->execute([$id, $before->format('Y-m-d'), $today->format('Y-m-d')]);
    return practiceSummary($query, $start, $days) + [
        'start'=>$start, 'factor'=>rewardFactor($state), 'balance'=>$state['wallet']['coins'] ?? 0,
        'levels'=>$state['levels'] ?? [],
    ];
}
