<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * Append-only audit log for all stock changes.
 * Never update or delete — only insert.
 */
class StockMovement extends Model
{
    use BelongsToBusiness, HasUuids;

    protected $table = 'stock_movements';

    public const UPDATED_AT = null; // immutable — no updated_at

    protected $fillable = [
        'business_id', 'product_id', 'user_id', 'type',
        'delta', 'quantity_after', 'reason', 'sale_id',
    ];

    protected $casts = [
        'delta' => 'decimal:4',
        'quantity_after' => 'decimal:4',
    ];
}
