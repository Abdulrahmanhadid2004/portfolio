<?php

// Vercel serverless entry point: hand every request to Laravel's front controller.
//
// The function lives at /api/index.php, so PHP reports that as the script path and
// Laravel would treat "/api" as the app's base URL — turning /api/portfolio into
// /portfolio. Present the request as if it came through public/index.php instead.
$_SERVER['SCRIPT_FILENAME'] = __DIR__.'/../public/index.php';
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require __DIR__.'/../public/index.php';
