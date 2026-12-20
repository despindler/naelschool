<?php
declare(strict_types=1);
require __DIR__ . '/../site/config.php';
require __DIR__ . '/../site/openai.php';

function verify(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

function mustReject(callable $action, string $expected): void
{
    try {
        $action();
    } catch (PracticeError $error) {
        verify($error->getMessage() === $expected, "Expected $expected");
        return;
    }
    throw new RuntimeException("Did not reject $expected");
}

$example = configuration(readSettings(__DIR__ . '/../site/.env.example'));
verify(!$example['ai']['enabled'] && !$example['ai']['vision'] && $example['parent'] === '' && $example['db'] === null, 'Unsafe defaults');
$apache = file_get_contents(__DIR__ . '/../site/.htaccess');
verify(preg_match('/<FilesMatch "([^"]+)">/', $apache, $match) === 1, 'Missing Apache rule');
foreach (['.env', '.env.example', '.env.bak', 'config.php', 'router.php', 'state.php', 'profile.php',
          'accounts.php', 'dashboard.php', 'overview.php'] as $name) {
    verify(preg_match('/' . $match[1] . '/', $name) === 1, 'Unprotected ' . $name);
}
foreach (['index.php','mathe.php','angeln.php','api.php','konto.php','progress.php','practice.js','lesson.mp3'] as $name) {
    verify(preg_match('/' . $match[1] . '/', $name) === 0, 'Blocked asset ' . $name);
}
$fixture = tempnam(sys_get_temp_dir(), 'lesson');
try {
    file_put_contents($fixture, "\xEF\xBB\xBF# Demo\r\nDB_NAME=lesson\r\nDB_USER = reader\n" .
        'DB_PASSWORD="A $sign #and ;=!"' . "\nOPENAI_API_KEY=fake-api-value\nOPENAI_ACCESS_CODE=only-test\n");
    $settings = configuration(readSettings($fixture));
    verify($settings['db']['password'] === 'A $sign #and ;=!', 'Password changed');
    verify($settings['db']['dsn'] === 'mysql:host=localhost;port=3306;dbname=lesson;charset=utf8mb4', 'DSN');
    file_put_contents($fixture, '');
    reserveRequest($fixture, 1, '2026-12-17');
    mustReject(fn() => reserveRequest($fixture, 1, '2026-12-17'), 'DAILY_LIMIT');
    reserveRequest($fixture, 1, '2026-12-18');
} finally {
    unlink($fixture);
}
foreach ([['DB_USER'=>'user'], ['DB_USER'=>'u','DB_NAME'=>'lesson;host=other'], ['OPENAI_DRAWINGS'=>'maybe']] as $bad) {
    try {
        configuration($bad);
        throw new RuntimeException('Invalid setting accepted');
    } catch (InvalidArgumentException $ok) {}
}

$catalog = practiceCatalog();
verify(count(array_unique(array_column($catalog, 'text'))) === 200, 'Duplicate sentences');
foreach ($catalog as $task) {
    $clip = __DIR__ . '/../site/assets/audio/' . $task['clip'] . '.mp3';
    verify(is_file($clip) && filesize($clip) > 30000, 'Missing audio ' . $task['id']);
}

$config = $settings['ai'];
$round = ['action'=>'round','code'=>'only-test','focus'=>'room','seed'=>12];
$fake = static fn(array $value) => static function ($config, $request) use ($value) {
    verify($request['store'] === false && $request['text']['format']['strict'] === true, 'Request settings');
    verify(!str_contains(json_encode($request), 'only-test') && !str_contains(json_encode($request), 'fake-api-value'), 'Secret in prompt');
    return ['status'=>'completed','output'=>[['type'=>'reasoning'], ['type'=>'message',
        'content'=>[['type'=>'output_text','text'=>json_encode($value)]]]]];
};
$valid = ['tasks'=>[106,107,152,203,299]];
$never = static function () { throw new RuntimeException('Should not contact provider'); };
verify(runPractice($config, $round, $fake($valid)) === $valid, 'Round mismatch');
mustReject(fn() => runPractice($example['ai'], $round, $never), 'AI_DISABLED');
mustReject(fn() => runPractice($config, ['code'=>'wrong']+$round, $never), 'ACCESS_DENIED');
mustReject(fn() => runPractice($config, ['focus'=>'anything']+$round, $never), 'INVALID_REQUEST');
foreach ([[101,102,103,104,104], [100,110,120,130,301], ['101',102,103,104,105]] as $invalid) {
    mustReject(fn() => runPractice($config, $round, $fake(['tasks'=>$invalid])), 'AI_INVALID_RESULT');
}
mustReject(fn() => outputData(['status'=>'incomplete']), 'AI_INVALID_RESULT');
mustReject(fn() => outputData(['status'=>'completed','output'=>[['type'=>'message','content'=>[['type'=>'refusal']]]]]), 'AI_INVALID_RESULT');
$bits = base64_encode(str_repeat("\xff", 1600) . str_repeat("\x00", 1600));
$sketch = ['action'=>'sketch','code'=>'only-test','pixels'=>$bits];
mustReject(fn() => runPractice($config, $sketch, $never), 'AI_DISABLED');
$config['vision'] = true;
mustReject(fn() => runPractice($config, ['pixels'=>'bad']+$sketch, $never), 'INVALID_SKETCH');
mustReject(fn() => runPractice($config, $sketch, $fake(['item'=>'other'])), 'AI_INVALID_RESULT');
verify(runPractice($config, $sketch, $fake(['item'=>'unknown'])) === ['item'=>'unknown'], 'Unknown fallback');
verify(substr(sketchPng($bits), 0, 8) === "\x89PNG\r\n\x1a\n", 'PNG signature');
echo "Configuration, catalog, spending cap and simulated model responses OK\n";
