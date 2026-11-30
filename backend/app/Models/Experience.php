<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Experience extends ContentModel
{
    public const COLLECTION = 'experiences';

    protected $table = 'experiences';

    public function group(): BelongsTo
    {
        return $this->belongsTo(ExperienceGroup::class, 'experience_group_id');
    }
}
