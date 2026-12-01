<?php

namespace App\Console\Commands;

use App\Models\Setting;
use Database\Seeders\ProfileContentSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Replaces the site content (profile, projects, experience, skills…) with the starter
 * content from ProfileContentSeeder. Site texts, messages, uploads and the admin login stay.
 */
class ResetContent extends Command
{
    protected $signature = 'content:reset {--force : Skip the confirmation}';

    protected $description = 'Replace all portfolio content with the starter content (ProfileContentSeeder)';

    public function handle(): int
    {
        if (! $this->option('force') && ! $this->confirm('This deletes every project, position, skill… and the profile. Continue?')) {
            return self::FAILURE;
        }

        DB::transaction(function () {
            foreach (config('portfolio.collections') as $collection) {
                $collection['model']::query()->delete();
            }
            Setting::whereKey('profile')->delete();
            $this->call('db:seed', ['--class' => ProfileContentSeeder::class, '--force' => true]);
        });

        $this->info('Content replaced.');

        return self::SUCCESS;
    }
}
