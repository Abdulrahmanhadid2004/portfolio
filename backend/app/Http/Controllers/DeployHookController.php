<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;

/**
 * POST /api/deploy — runs `app:deploy` (migrate + seed) on the server itself, for hosts
 * without a build step that can reach the database (Wasmer Edge).
 * Needs "Authorization: Bearer <token>", where token = HMAC-SHA256("deploy-hook", APP_KEY).
 * Add ?sync_admin=1 to re-apply ADMIN_EMAIL / ADMIN_PASSWORD, and ?reset_content=1 to replace
 * all content with the starter content (php artisan content:reset).
 */
class DeployHookController
{
    public function __invoke(Request $request)
    {
        $key = (string) config('app.key');
        $token = (string) $request->bearerToken();
        abort_unless($key !== '' && $token !== '' && hash_equals(hash_hmac('sha256', 'deploy-hook', $key), $token), 404);

        @set_time_limit(0);
        Artisan::call('app:deploy', ['--no-interaction' => true]);
        $output = Artisan::output();

        if ($request->boolean('reset_content')) {
            Artisan::call('content:reset', ['--force' => true, '--no-interaction' => true]);
            $output .= Artisan::output();
        }

        if ($request->boolean('sync_admin')) {
            Artisan::call('admin:sync', ['--no-interaction' => true]);
            $output .= Artisan::output();
        }

        return response($output, 200, ['Content-Type' => 'text/plain; charset=utf-8']);
    }
}
