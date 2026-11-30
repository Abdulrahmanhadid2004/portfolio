<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/** Serves uploaded files at /uploads/{name}. */
class UploadController extends Controller
{
    public function show(string $name): BinaryFileResponse
    {
        abort_unless(preg_match('/^[\w.-]+$/', $name) && Storage::disk('local')->exists("uploads/$name"), 404);

        return response()->file(Storage::disk('local')->path("uploads/$name"), [
            'Cache-Control' => 'public, max-age=2592000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
