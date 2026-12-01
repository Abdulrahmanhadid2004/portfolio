<?php

use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DeployHookController;
use App\Http\Controllers\PortfolioController;
use Illuminate\Support\Facades\Route;

// ---------- Deploy hook (token-protected, see DeployHookController) ----------
// No rate limiter here: it needs the cache table, which this route creates.
Route::post('/deploy', DeployHookController::class);

// ---------- Public ----------
Route::get('/portfolio', [PortfolioController::class, 'show']);
Route::post('/track', [PortfolioController::class, 'track'])->middleware('throttle:30,1');
Route::post('/contact', [PortfolioController::class, 'contact'])->middleware('throttle:5,10');

// Everything below uses the session + CSRF middleware ("web" group) explicitly, so the
// dashboard login works from any address the Next.js site is opened on — not only the
// hosts listed in SANCTUM_STATEFUL_DOMAINS.
Route::middleware('web')->group(function () {

// ---------- Auth (session cookies) ----------
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,15');
Route::post('/logout', [AuthController::class, 'logout']);
Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');

// ---------- Dashboard ----------
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get('/schema', [DashboardController::class, 'schema']);
    Route::get('/stats', [DashboardController::class, 'stats']);
    Route::get('/settings', [DashboardController::class, 'settings']);
    Route::put('/settings', [DashboardController::class, 'saveSettings']);
    Route::get('/texts', [DashboardController::class, 'texts']);
    Route::put('/texts', [DashboardController::class, 'saveTexts']);

    Route::get('/messages', [DashboardController::class, 'messages']);
    Route::patch('/messages/{message}', [DashboardController::class, 'markMessage']);
    Route::delete('/messages/{message}', [DashboardController::class, 'deleteMessage']);

    Route::get('/uploads', [DashboardController::class, 'uploads']);
    Route::post('/uploads', [DashboardController::class, 'upload']);
    Route::delete('/uploads/{name}', [DashboardController::class, 'deleteUpload']);

    Route::post('/password', [DashboardController::class, 'password']);

    // Generic CRUD for every content section (projects, experiences, …)
    Route::get('/content/{collection}', [ContentController::class, 'index']);
    Route::post('/content/{collection}', [ContentController::class, 'store']);
    Route::post('/content/{collection}/reorder', [ContentController::class, 'reorder']);
    Route::put('/content/{collection}/{id}', [ContentController::class, 'update'])->whereNumber('id');
    Route::delete('/content/{collection}/{id}', [ContentController::class, 'destroy'])->whereNumber('id');
});

});
