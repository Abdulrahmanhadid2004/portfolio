<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** An uploaded file, kept in the database and served at /uploads/{name}. */
class Media extends Model
{
    protected $table = 'media';

    protected $fillable = ['name', 'mime', 'size', 'data'];

    protected $hidden = ['data'];

    public static function storeContents(string $contents, string $mime, string $extension, ?string $name = null): self
    {
        $name ??= now()->format('YmdHis').'-'.Str::lower(Str::random(10)).'.'.$extension;

        return static::updateOrCreate(['name' => $name], [
            'mime' => $mime,
            'size' => strlen($contents),
            'data' => base64_encode($contents),
        ]);
    }

    public function contents(): string
    {
        return base64_decode($this->data);
    }

    public function url(): string
    {
        return '/uploads/'.$this->name;
    }
}
