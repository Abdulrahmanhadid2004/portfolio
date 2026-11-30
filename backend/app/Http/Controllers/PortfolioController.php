<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Setting;
use App\Support\ContentSchema;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Public, read-only API used by the Next.js site. */
class PortfolioController extends Controller
{
    public function show(): JsonResponse
    {
        $out = [
            'settings' => (object) Setting::read('profile'),
            'texts' => ContentSchema::texts(Setting::read('texts')),
        ];
        foreach (config('portfolio.collections') as $name => $c) {
            $out[str_replace('-', '_', $name)] = $c['model']::published()->get();
        }

        return response()->json($out);
    }

    public function track(): JsonResponse
    {
        $day = now()->toDateString();
        $updated = DB::table('page_views')->where('day', $day)->increment('count');
        if (! $updated) {
            DB::table('page_views')->insertOrIgnore(['day' => $day, 'count' => 1]);
        }

        return response()->json(['ok' => true]);
    }

    public function contact(Request $request): JsonResponse
    {
        if ($request->filled('website')) {
            return response()->json(['ok' => true]); // honeypot: bots fill hidden fields
        }
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:200'],
            'subject' => ['nullable', 'string', 'max:200'],
            'message' => ['required', 'string', 'max:5000'],
        ]);
        Message::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'subject' => $data['subject'] ?? null,
            'body' => $data['message'],
        ]);

        return response()->json(['ok' => true]);
    }
}
