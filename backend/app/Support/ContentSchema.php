<?php

namespace App\Support;

use Illuminate\Validation\Rule;

/**
 * Turns the field definitions in config/portfolio.php into validation
 * rules, and cleans validated input into the shape stored in the database.
 */
class ContentSchema
{
    public static function collection(string $name): ?array
    {
        return config("portfolio.collections.$name");
    }

    public static function settingsFields(): array
    {
        return collect(config('portfolio.settings'))->pluck('fields')->flatten(1)->all();
    }

    /** Laravel validation rules for a list of fields. */
    public static function rules(array $fields): array
    {
        $rules = [];
        foreach ($fields as $f) {
            $k = $f['key'];
            $required = ! empty($f['required']);
            if (! empty($f['i18n'])) {
                $rules[$k] = ['nullable', 'array'];
                if ($f['type'] === 'list') {
                    $rules["$k.en"] = ['nullable', 'array', 'max:50'];
                    $rules["$k.ar"] = ['nullable', 'array', 'max:50'];
                    $rules["$k.en.*"] = ['nullable', 'string', 'max:500'];
                    $rules["$k.ar.*"] = ['nullable', 'string', 'max:500'];
                } else {
                    $max = $f['type'] === 'longtext' ? 20000 : 2000;
                    $rules["$k.en"] = [$required ? 'required' : 'nullable', 'string', "max:$max"];
                    $rules["$k.ar"] = ['nullable', 'string', "max:$max"];
                }

                continue;
            }
            $rules[$k] = match ($f['type']) {
                'bool' => ['nullable', 'boolean'],
                'range' => ['nullable', 'integer', 'min:'.($f['min'] ?? 0), 'max:'.($f['max'] ?? 100)],
                'ref' => ['nullable', 'integer'],
                'tags', 'list' => ['nullable', 'array', 'max:50'],
                'images' => ['nullable', 'array', 'max:30'],
                'url' => ['nullable', 'url:http,https', 'max:500'],
                'email' => ['nullable', 'email', 'max:200'],
                'month' => [$required ? 'required' : 'nullable', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
                'color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
                'select' => ['nullable', Rule::in($f['options'])],
                'image', 'file' => ['nullable', 'string', 'max:500', 'regex:/^(\/uploads\/[\w.-]+|https?:\/\/\S+)$/'],
                'longtext' => [$required ? 'required' : 'nullable', 'string', 'max:20000'],
                default => [$required ? 'required' : 'nullable', 'string', 'max:2000'],
            };
            if (in_array($f['type'], ['tags', 'list'], true)) {
                $rules["$k.*"] = ['nullable', 'string', 'max:500'];
            }
            if ($f['type'] === 'images') {
                $rules["$k.*"] = ['string', 'max:500', 'regex:/^(\/uploads\/[\w.-]+|https?:\/\/\S+)$/'];
            }
        }

        return $rules;
    }

    /** Readable attribute names for validation messages. */
    public static function attributes(array $fields): array
    {
        $names = [];
        foreach ($fields as $f) {
            $names[$f['key']] = $f['label'];
            $names[$f['key'].'.en'] = $f['label'].' (English)';
            $names[$f['key'].'.ar'] = $f['label'].' (Arabic)';
        }

        return $names;
    }

    /** Validated input → stored values (trimmed strings, clean lists, {en, ar}). */
    public static function clean(array $fields, array $input): array
    {
        $list = fn ($v) => array_values(array_filter(array_map(fn ($s) => trim((string) $s), (array) ($v ?? [])), fn ($s) => $s !== ''));
        $str = fn ($v) => ($s = trim((string) ($v ?? ''))) === '' ? null : $s;

        $out = [];
        foreach ($fields as $f) {
            $k = $f['key'];
            $v = $input[$k] ?? null;
            if (! empty($f['i18n'])) {
                $out[$k] = $f['type'] === 'list'
                    ? ['en' => $list($v['en'] ?? []), 'ar' => $list($v['ar'] ?? [])]
                    : ['en' => $str($v['en'] ?? null), 'ar' => $str($v['ar'] ?? null)];

                continue;
            }
            $out[$k] = match ($f['type']) {
                'bool' => (bool) $v,
                'range' => (int) ($v ?? 0),
                'ref' => $v ? (int) $v : null,
                'tags', 'list', 'images' => $list($v),
                default => $str($v),
            };
        }

        return $out;
    }

    /** Site texts: defaults from config merged with saved overrides → [key => [en, ar]]. */
    public static function texts(array $overrides = []): array
    {
        $out = [];
        foreach (config('portfolio.texts') as $group) {
            foreach ($group['items'] as [$key, $en, $ar]) {
                $o = $overrides[$key] ?? [];
                $out[$key] = ['en' => ($o['en'] ?? '') ?: $en, 'ar' => ($o['ar'] ?? '') ?: $ar];
            }
        }

        return $out;
    }

    public static function textKeys(): array
    {
        return collect(config('portfolio.texts'))->pluck('items')->flatten(1)->pluck(0)->all();
    }
}
