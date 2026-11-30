<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Setting;
use App\Support\ContentSchema;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;

class DashboardController extends Controller
{
    public function schema(): JsonResponse
    {
        $collections = collect(config('portfolio.collections'))->map(fn ($c) => collect($c)->except('model'));

        return response()->json(['collections' => $collections, 'settings' => config('portfolio.settings')]);
    }

    public function stats(): JsonResponse
    {
        $counts = collect(config('portfolio.collections'))->map(fn ($c) => $c['model']::count());
        $views = DB::table('page_views')->where('day', '>=', now()->subDays(13)->toDateString())->pluck('count', 'day');
        $days = collect(range(13, 0))->map(function ($i) use ($views) {
            $d = now()->subDays($i)->toDateString();

            return ['day' => $d, 'count' => (int) ($views[$d] ?? 0)];
        });

        return response()->json([
            'counts' => $counts,
            'unread' => Message::whereNull('read_at')->count(),
            'days' => $days,
            'total_views' => (int) DB::table('page_views')->sum('count'),
            'recent' => Message::latest('id')->limit(5)->get(['id', 'name', 'subject', 'read_at', 'created_at']),
        ]);
    }

    public function settings(): JsonResponse
    {
        return response()->json((object) Setting::read('profile'));
    }

    public function saveSettings(Request $request): JsonResponse
    {
        $fields = ContentSchema::settingsFields();
        $input = $request->validate(ContentSchema::rules($fields), [], ContentSchema::attributes($fields));
        $data = ContentSchema::clean($fields, $input);
        Setting::write('profile', $data);

        return response()->json($data);
    }

    public function texts(): JsonResponse
    {
        $groups = collect(config('portfolio.texts'))->map(fn ($g) => [
            'group' => $g['group'],
            'items' => collect($g['items'])->map(fn ($i) => ['key' => $i[0], 'en' => $i[1], 'ar' => $i[2]]),
        ]);

        return response()->json(['groups' => $groups, 'values' => (object) Setting::read('texts')]);
    }

    public function saveTexts(Request $request): JsonResponse
    {
        $keys = array_flip(ContentSchema::textKeys());
        $out = [];
        foreach ((array) $request->input() as $key => $v) {
            if (! isset($keys[$key]) || ! is_array($v)) {
                continue;
            }
            $en = mb_substr(trim((string) ($v['en'] ?? '')), 0, 500);
            $ar = mb_substr(trim((string) ($v['ar'] ?? '')), 0, 500);
            if ($en !== '' || $ar !== '') {
                $out[$key] = ['en' => $en, 'ar' => $ar];
            }
        }
        Setting::write('texts', $out);

        return response()->json((object) $out);
    }

    // ----- Messages -----
    public function messages(): JsonResponse
    {
        return response()->json(Message::latest('id')->get());
    }

    public function markMessage(Request $request, Message $message): JsonResponse
    {
        $message->update(['read_at' => $request->boolean('read') ? now() : null]);

        return response()->json($message);
    }

    public function deleteMessage(Message $message): JsonResponse
    {
        $message->delete();

        return response()->json(['ok' => true]);
    }

    // ----- Uploads -----
    public function uploads(): JsonResponse
    {
        $disk = Storage::disk('local');
        $files = collect($disk->files('uploads'))
            ->map(fn ($p) => ['url' => '/'.$p, 'size' => $disk->size($p), 'time' => $disk->lastModified($p)])
            ->sortByDesc('time')->values();

        return response()->json($files);
    }

    public function upload(Request $request): JsonResponse
    {
        $request->validate(['file' => ['required', 'file', 'max:10240', 'mimes:jpg,jpeg,png,webp,gif,avif,pdf']]);
        $file = $request->file('file');
        $name = now()->format('YmdHis').'-'.bin2hex(random_bytes(5)).'.'.$file->extension();
        $file->storeAs('uploads', $name, 'local');

        return response()->json(['url' => "/uploads/$name"]);
    }

    public function deleteUpload(string $name): JsonResponse
    {
        abort_unless(preg_match('/^[\w.-]+$/', $name), 404);
        Storage::disk('local')->delete("uploads/$name");

        return response()->json(['ok' => true]);
    }

    public function password(Request $request): JsonResponse
    {
        $request->validate([
            'current' => ['required', 'current_password'],
            'next' => ['required', 'confirmed', Password::min(8)],
        ]);
        $request->user()->update(['password' => Hash::make($request->input('next'))]);

        return response()->json(['ok' => true]);
    }
}
