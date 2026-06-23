<?php

declare(strict_types=1);

namespace App\Domains\Sales\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItem extends Model
{
    use HasUuids;

    protected $table = 'sale_items';

    protected $fillable = [
        'sale_id', 'product_id', 'product_name', 'qty',
        'sell_unit', 'stock_unit', 'deducts_qty', 'selling_price', 'cost_price',
    ];

    protected $casts = [
        'qty' => 'decimal:4',
        'deducts_qty' => 'decimal:4',
        'selling_price' => 'decimal:2',
        'cost_price' => 'decimal:2',
    ];

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    /** Profit contribution of this line item */
    public function profit(): float
    {
        return (float) (($this->selling_price - $this->cost_price) * $this->qty);
    }
}
