<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductSubUnit extends Model
{
    use HasUuids;

    protected $table = 'product_sub_units';

    protected $fillable = ['product_id', 'name', 'ratio', 'selling_price'];

    protected $casts = ['selling_price' => 'decimal:2', 'ratio' => 'integer'];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
