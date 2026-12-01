<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $email = strtolower(env('ADMIN_EMAIL', 'admin@portfolio.local'));
        if (! User::where('email', $email)->exists()) {
            $password = env('ADMIN_PASSWORD') ?: Str::password(16, symbols: false);
            User::create(['name' => 'Admin', 'email' => $email, 'password' => Hash::make($password)]);
            $this->command?->info("Admin account: $email".(env('ADMIN_PASSWORD') ? '' : "  password: $password"));
        }

        $this->call(ProfileContentSeeder::class);
    }
}
