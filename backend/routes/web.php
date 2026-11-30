<?php

use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json(['name' => 'Portfolio API', 'site' => env('FRONTEND_URL', 'http://localhost:3000')]));

Route::get('/uploads/{name}', [UploadController::class, 'show']);
