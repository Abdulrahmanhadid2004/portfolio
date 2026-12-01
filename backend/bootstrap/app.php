<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

require __DIR__.'/serverless.php';

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Dashboard routes opt into sessions with the "web" group (see routes/api.php),
        // so Sanctum's host-based stateful detection isn't needed.
        $middleware->redirectGuestsTo(fn () => null);
        // Behind a host's load balancer (Render, etc.): trust its X-Forwarded-* headers.
        $middleware->trustProxies(at: '*');
        // Public, anonymous endpoints (rate-limited instead).
        $middleware->validateCsrfTokens(except: ['api/track', 'api/contact']);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->shouldRenderJsonWhen(fn ($request) => $request->is('api/*') || $request->expectsJson());
    })->create();
