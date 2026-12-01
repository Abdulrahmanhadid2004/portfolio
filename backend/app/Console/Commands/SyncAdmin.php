<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Applies ADMIN_EMAIL / ADMIN_PASSWORD from .env to the dashboard account.
 * The seeder only creates the admin once, so run this after changing .env.
 */
class SyncAdmin extends Command
{
    protected $signature = 'admin:sync';

    protected $description = 'Update the dashboard login to the ADMIN_EMAIL and ADMIN_PASSWORD in .env';

    public function handle(): int
    {
        $email = strtolower(trim((string) env('ADMIN_EMAIL')));
        $password = (string) env('ADMIN_PASSWORD');

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('ADMIN_EMAIL in .env is missing or not a valid email.');

            return self::FAILURE;
        }
        if (strlen($password) < 8) {
            $this->error('ADMIN_PASSWORD in .env must be at least 8 characters.');

            return self::FAILURE;
        }

        // This app has a single admin: reuse the account with this email, else the existing one.
        $user = User::where('email', $email)->first() ?? User::orderBy('id')->first() ?? new User(['name' => 'Admin']);

        // Safe to run on every deploy: do nothing (and keep everyone signed in) if already up to date.
        if ($user->exists && $user->email === $email && Hash::check($password, $user->password)) {
            $this->info("Dashboard login already up to date: $email");

            return self::SUCCESS;
        }
        $user->email = $email;
        $user->password = Hash::make($password);
        $user->save();

        // Sign out any open dashboard sessions so the new password takes effect everywhere.
        DB::table('sessions')->where('user_id', $user->id)->delete();
        $user->forceFill(['remember_token' => null])->save();

        $this->info("Dashboard login updated: $email");

        return self::SUCCESS;
    }
}
