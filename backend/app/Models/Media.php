<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** An uploaded file, kept in the database and served at /uploads/{name}. */
class Media extends Model
{
    /**
     * Files are read back in pieces of this many base64 characters. Some hosts (Wasmer Edge)
     * time out when the database sends one large value, while small rows are fine.
     */
    private const CHUNK = 8000;

    protected $table = 'media';

    protected $fillable = ['name', 'mime', 'size', 'data'];

    protected $hidden = ['data'];

    /** Columns to load when the file contents aren't needed. */
    public const META = ['id', 'name', 'mime', 'size', 'created_at', 'updated_at'];

    public static function storeContents(string $contents, string $mime, string $extension, ?string $name = null): self
    {
        $name ??= now()->format('YmdHis').'-'.Str::lower(Str::random(10)).'.'.$extension;

        $media = static::where('name', $name)->first(self::META) ?? new static(['name' => $name]);
        $media->fill([
            'mime' => $mime,
            'size' => strlen($contents),
            'data' => base64_encode($contents),
        ])->save();

        return $media;
    }

    public function contents(): string
    {
        if (array_key_exists('data', $this->attributes)) {
            return base64_decode((string) $this->attributes['data']);
        }

        $row = static::query()->whereKey($this->getKey());
        $length = (int) (clone $row)->selectRaw('length(data) as l')->value('l');

        $data = '';
        for ($offset = 1; $offset <= $length; $offset += self::CHUNK) {
            $data .= (clone $row)->selectRaw('substr(data, ?, ?) as c', [$offset, self::CHUNK])->value('c');
        }

        return base64_decode($data);
    }

    public function url(): string
    {
        return '/uploads/'.$this->name;
    }
}
