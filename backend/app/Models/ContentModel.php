<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Base for every portfolio section. Casts come from config/portfolio.php,
 * so bilingual fields ({"en","ar"}) and lists are decoded automatically.
 */
abstract class ContentModel extends Model
{
    /** Key of this model in config('portfolio.collections'). */
    public const COLLECTION = '';

    protected $guarded = ['id', 'created_at', 'updated_at'];

    protected $hidden = ['created_at'];

    public static function fieldsConfig(): array
    {
        return config('portfolio.collections.'.static::COLLECTION.'.fields', []);
    }

    protected function casts(): array
    {
        $casts = ['visible' => 'boolean', 'position' => 'integer'];
        foreach (static::fieldsConfig() as $f) {
            $casts[$f['key']] = match (true) {
                ! empty($f['i18n']), in_array($f['type'], ['tags', 'list', 'images'], true) => 'array',
                $f['type'] === 'bool' => 'boolean',
                $f['type'] === 'range', $f['type'] === 'ref' => 'integer',
                default => 'string',
            };
        }

        return $casts;
    }

    public function scopeOrdered(Builder $q): Builder
    {
        return $q->orderBy('position')->orderBy('id');
    }

    public function scopePublished(Builder $q): Builder
    {
        return $q->where('visible', true)->ordered();
    }
}
