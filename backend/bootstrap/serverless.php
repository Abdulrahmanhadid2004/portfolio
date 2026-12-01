<?php

/*
|--------------------------------------------------------------------------
| Serverless hosting defaults (Vercel, Wasmer Edge)
|--------------------------------------------------------------------------
| Runs before Laravel boots. Only fills in values that are not already set,
| so anything configured in the host's environment variables wins.
*/

$setDefault = static function (string $key, string $value): void {
    $current = getenv($key);
    if ($current === false || $current === '') {
        putenv("$key=$value");
        $_ENV[$key] = $_SERVER[$key] = $value;
    }
};

if (getenv('VERCEL') || getenv('APP_SERVERLESS')) {
    // On Vercel and Wasmer Edge only /tmp is writable: keep every cache and compiled file there.
    foreach ([
        'APP_CONFIG_CACHE' => '/tmp/config.php',
        'APP_EVENTS_CACHE' => '/tmp/events.php',
        'APP_PACKAGES_CACHE' => '/tmp/packages.php',
        'APP_ROUTES_CACHE' => '/tmp/routes.php',
        'APP_SERVICES_CACHE' => '/tmp/services.php',
        'VIEW_COMPILED_PATH' => '/tmp/views',
        'APP_ENV' => 'production',
        'APP_DEBUG' => 'false',
        'LOG_CHANNEL' => 'stderr',
        'DB_CONNECTION' => 'pgsql',
        'SESSION_DRIVER' => 'database',
        'SESSION_SECURE_COOKIE' => 'true',
        'CACHE_STORE' => 'database',
    ] as $key => $value) {
        $setDefault($key, $value);
    }
    if (! is_dir('/tmp/views')) {
        @mkdir('/tmp/views', 0777, true);
    }
}

// No APP_KEY configured? Derive a stable one from the (secret) database URL,
// so the host needs one secret less. Changing the database password rotates it,
// which only signs everyone out of the dashboard.
if ((getenv('APP_KEY') ?: '') === '' && ($url = getenv('DB_URL'))) {
    $setDefault('APP_KEY', 'base64:'.base64_encode(hash_hmac('sha256', 'laravel-app-key', $url, true)));
}
