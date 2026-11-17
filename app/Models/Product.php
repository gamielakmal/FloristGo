<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'id',
        'category_id',
        'name',
        'slug',
        'description',
        'care_instructions',
        'spesifikasi',
        'harga',
        'stock',
        'img',
        'badge',
        'is_hero',
        'is_active',
    ];

    protected $casts = [
        'care_instructions' => 'array',
        'spesifikasi' => 'array',
        'harga' => 'float',
        'is_hero' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}
