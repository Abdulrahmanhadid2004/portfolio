<?php

// Wasmer Edge entry point (PHP's built-in server): serve real files from public/,
// send everything else to Laravel's front controller.
$public = dirname(__DIR__).'/public';
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');

if ($path !== '/' && ! str_contains($path, '..') && is_file($public.$path)) {
    return false;
}

$_SERVER['SCRIPT_FILENAME'] = $public.'/index.php';
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require $public.'/index.php';
