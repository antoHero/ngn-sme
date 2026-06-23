<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property string $id
 * @property string $business_id
 * @property string $name
 * @property string $unit
 * @property float $cost_price
 * @property float $selling_price
 * @property float $quantity
 * @property int $low_stock_threshold
 * @property string|null $emoji
 * @property string|null $barcode
 */
class Product extends Model
{
    use BelongsToBusiness, HasUuids, SoftDeletes;

    protected $table = 'products';

    protected $fillable = [
        'business_id', 'name', 'unit', 'cost_price', 'selling_price',
        'quantity', 'low_stock_threshold', 'emoji', 'barcode',
    ];

    protected $casts = [
        'cost_price' => 'decimal:2',
        'selling_price' => 'decimal:2',
        'quantity' => 'decimal:2',
        'low_stock_threshold' => 'integer',
    ];

    public function subUnit(): HasMany
    {
        return $this->hasMany(ProductSubUnit::class, 'product_id');
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'product_id');
    }

    public function isLowStock(): bool
    {
        return $this->quantity <= $this->low_stock_threshold;
    }
}
