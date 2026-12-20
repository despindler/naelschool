<?php
declare(strict_types=1);

// Only public files may be served by PHP's development server, which ignores .htaccess.
if (PHP_SAPI !== 'cli-server') {
    http_response_code(404);
    exit;
}
$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
if ($path === '/' || $path === '/index.php') {
    require __DIR__ . '/index.php';
    return true;
}
if ($path === '/manage') {
    header('Location: manage/');
    return true;
}
if ($path === '/manage/' || $path === '/manage/index.php') {
    require __DIR__ . '/manage/index.php';
    return true;
}
if ($path === '/konto.php' || $path === '/progress.php') {
    require __DIR__ . $path;
    return true;
}
if ($path === '/api.php') {
    require __DIR__ . '/api.php';
    return true;
}
if ($path === '/mathe.php') {
    require __DIR__ . '/mathe.php';
    return true;
}
if ($path === '/angeln.php') {
    require __DIR__ . '/angeln.php';
    return true;
}
if (preg_match('~^/assets/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:svg|mp3|css|js|woff2|txt)$~D', $path)) {
    return false;
}
http_response_code(404);
exit;
