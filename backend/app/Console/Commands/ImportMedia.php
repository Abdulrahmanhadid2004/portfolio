<?php

namespace App\Console\Commands;

use App\Models\Media;
use Illuminate\Console\Command;

/**
 * Copies image/PDF files from a folder into the media table (served at /uploads/{name}).
 * Used for files uploaded before uploads moved into the database, and for seed images.
 */
class ImportMedia extends Command
{
    protected $signature = 'media:import {path? : Folder to import (default: storage/app/private/uploads)}';

    protected $description = 'Import files from a folder into the database-backed media library';

    private const TYPES = [
        'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp',
        'gif' => 'image/gif', 'avif' => 'image/avif', 'pdf' => 'application/pdf',
    ];

    public function handle(): int
    {
        $dir = $this->argument('path') ?: storage_path('app/private/uploads');
        if (! is_dir($dir)) {
            $this->info("Nothing to import: $dir does not exist.");

            return self::SUCCESS;
        }

        $added = 0;
        foreach (glob(rtrim($dir, '/\\').DIRECTORY_SEPARATOR.'*') as $file) {
            $name = basename($file);
            $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            if (! is_file($file) || ! isset(self::TYPES[$ext]) || ! preg_match('/^[\w.-]+$/', $name) || Media::where('name', $name)->exists()) {
                continue;
            }
            Media::storeContents(file_get_contents($file), self::TYPES[$ext], $ext, $name);
            $added++;
        }
        $this->info("Imported $added file(s) from $dir.");

        return self::SUCCESS;
    }
}
