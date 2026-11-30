<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Columns every content table shares. */
    private function common(Blueprint $t): void
    {
        $t->boolean('visible')->default(true);
        $t->unsignedInteger('position')->default(0)->index();
        $t->timestamps();
    }

    public function up(): void
    {
        Schema::create('settings', function (Blueprint $t) {
            $t->string('key')->primary();
            $t->json('value');
            $t->timestamps();
        });

        Schema::create('projects', function (Blueprint $t) {
            $t->id();
            $t->json('title');
            $t->json('summary')->nullable();
            $t->json('description')->nullable();
            $t->string('cover')->nullable();
            $t->json('gallery')->nullable();
            $t->json('category')->nullable();
            $t->string('year', 20)->nullable();
            $t->json('role')->nullable();
            $t->json('client')->nullable();
            $t->json('tags')->nullable();
            $t->string('live_url')->nullable();
            $t->string('repo_url')->nullable();
            $t->boolean('featured')->default(false);
            $this->common($t);
        });

        Schema::create('experience_groups', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->string('icon', 20)->nullable();
            $t->json('description')->nullable();
            $t->json('tags')->nullable();
            $this->common($t);
        });

        Schema::create('experiences', function (Blueprint $t) {
            $t->id();
            $t->foreignId('experience_group_id')->nullable()->constrained()->nullOnDelete();
            $t->json('title');
            $t->json('company');
            $t->string('company_url')->nullable();
            $t->json('location')->nullable();
            $t->json('employment_type')->nullable();
            $t->string('start_date', 7);
            $t->string('end_date', 7)->nullable();
            $t->boolean('current')->default(false);
            $t->json('description')->nullable();
            $t->json('achievements')->nullable();
            $t->json('tags')->nullable();
            $this->common($t);
        });

        Schema::create('education', function (Blueprint $t) {
            $t->id();
            $t->json('degree');
            $t->json('institution');
            $t->string('url')->nullable();
            $t->string('start_date', 7)->nullable();
            $t->string('end_date', 7)->nullable();
            $t->json('grade')->nullable();
            $t->json('description')->nullable();
            $this->common($t);
        });

        Schema::create('skills', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->json('category');
            $t->unsignedTinyInteger('level')->default(0);
            $this->common($t);
        });

        Schema::create('services', function (Blueprint $t) {
            $t->id();
            $t->json('title');
            $t->string('icon', 20)->nullable();
            $t->json('description')->nullable();
            $this->common($t);
        });

        Schema::create('certifications', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->json('issuer');
            $t->string('date', 7)->nullable();
            $t->string('credential_url')->nullable();
            $this->common($t);
        });

        Schema::create('testimonials', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->json('role')->nullable();
            $t->json('company')->nullable();
            $t->string('avatar')->nullable();
            $t->json('quote');
            $this->common($t);
        });

        Schema::create('messages', function (Blueprint $t) {
            $t->id();
            $t->string('name', 120);
            $t->string('email', 200);
            $t->string('subject', 200)->nullable();
            $t->text('body');
            $t->timestamp('read_at')->nullable();
            $t->timestamps();
        });

        Schema::create('page_views', function (Blueprint $t) {
            $t->date('day')->primary();
            $t->unsignedInteger('count')->default(0);
        });
    }

    public function down(): void
    {
        foreach (['page_views', 'messages', 'testimonials', 'certifications', 'services', 'skills',
                  'education', 'experiences', 'experience_groups', 'projects', 'settings'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
