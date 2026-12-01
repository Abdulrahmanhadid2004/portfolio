<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Uploaded files are stored in the database (base64), so they survive on hosts
 * whose disk is wiped on every restart (Render free tier, etc.).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->string('mime', 100);
            $t->unsignedInteger('size');
            $t->longText('data');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
