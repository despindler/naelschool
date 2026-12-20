<?php
declare(strict_types=1);

/** Literal values only. Never evaluate PHP, interpolate variables or print a source line. */
function readSettings(string $path): array
{
    if (!is_file($path)) {
        return [];
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES);
    if ($lines === false) {
        throw new RuntimeException('Configuration unreadable');
    }
    $settings = [];
    foreach ($lines as $index => $line) {
        $line = trim($index === 0 ? preg_replace('/^\xEF\xBB\xBF/', '', $line) : $line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        if (!preg_match('/^([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/D', $line, $match) || isset($settings[$match[1]])) {
            throw new InvalidArgumentException('Invalid or duplicate setting at line ' . ($index + 1));
        }
        [, $name, $value] = $match;
        if (str_starts_with($value, '"') || str_starts_with($value, "'")) {
            if (strlen($value) < 2 || !str_ends_with($value, $value[0])) {
                throw new InvalidArgumentException('Unclosed quote at line ' . ($index + 1));
            }
            $value = substr($value, 1, -1);
        }
        $settings[$name] = $value;
    }
    return $settings;
}

function configuration(array $env): array
{
    $db = null;
    $name = $env['DB_NAME'] ?? '';
    $user = $env['DB_USER'] ?? '';
    $password = $env['DB_PASSWORD'] ?? '';
    if ($name !== '' || $user !== '' || $password !== '') {
        $host = $env['DB_HOST'] ?? 'localhost';
        $port = (int) ($env['DB_PORT'] ?? '3306');
        if ($user === '' || $name === '' || $host === '' || preg_match('/[;\x00-\x1f]/', $host . $name)
            || !ctype_digit($env['DB_PORT'] ?? '3306') || $port < 1 || $port > 65535) {
            throw new InvalidArgumentException('Invalid database settings');
        }
        $dsn = "mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4";
        $db = compact('dsn', 'user', 'password');
    }
    $key = $env['OPENAI_API_KEY'] ?? '';
    $code = $env['OPENAI_ACCESS_CODE'] ?? '';
    $model = $env['OPENAI_MODEL'] ?? 'gpt-6-luna';
    $daily = $env['OPENAI_DAILY_LIMIT'] ?? '20';
    $drawings = $env['OPENAI_DRAWINGS'] ?? 'false';
    if (!preg_match('/^[A-Za-z0-9._-]{1,80}$/D', $model) || preg_match('/[\x00-\x20]/', $key)
        || !ctype_digit($daily) || (int) $daily > 1000 || !in_array($drawings, ['true','false'], true)) {
        throw new InvalidArgumentException('Invalid OpenAI settings');
    }
    $limit = (int) $daily;
    $enabled = $key !== '' && strlen($code) >= 8 && strlen($code) <= 128 && $limit > 0;
    $vision = $enabled && $drawings === 'true';
    return ['db' => $db, 'parent' => $env['PARENT_ACCESS_CODE'] ?? '', 'ai' => compact('key', 'code', 'model', 'limit', 'enabled', 'vision')];
}

function appSettings(): array
{
    return configuration(readSettings(__DIR__ . '/.env'));
}
