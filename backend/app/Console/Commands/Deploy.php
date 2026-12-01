<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

/**
 * Everything a fresh deploy needs, in one idempotent command:
 * migrate, seed starter content (only if missing), and optionally re-apply the admin login.
 * Run by Vercel's build (composer script "vercel") and by the Docker start script.
 */
class Deploy extends Command
{
    protected $signature = 'app:deploy';

    protected $description = 'Migrate the database, seed starter content and (optionally) sync the admin login';

    public function handle(): int
    {
        $this->call('migrate', ['--force' => true]);
        $this->call('db:seed', ['--force' => true]);

        if (filter_var(env('ADMIN_FORCE_SYNC', false), FILTER_VALIDATE_BOOL)) {
            $this->call('admin:sync');
        }

        return self::SUCCESS;
    }
}
