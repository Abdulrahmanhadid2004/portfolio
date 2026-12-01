<?php

namespace App\Http\Controllers;

use App\Models\Media;
use Illuminate\Http\Response;

/** Serves uploaded files at /uploads/{name} from the database. */
class UploadController extends Controller
{
    public function show(string $name): Response
    {
        abort_unless(preg_match('/^[\w.-]+$/', $name), 404);
        $media = Media::where('name', $name)->firstOrFail(Media::META);

        return response($media->contents(), 200, [
            'Content-Type' => $media->mime,
            'Content-Length' => (string) $media->size,
            'Cache-Control' => 'public, max-age=2592000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
