<?php

declare(strict_types=1);

namespace App\Domains\Sales\Models;

use App\Domains\CRM\Models\Customer;
use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Override;

/**
 * Append-only — sales are never mutated after creation.
 */
class Sale extends Model
{
    use BelongsToBusiness, HasUuids;

    protected $table = 'sales';

    protected $fillable = [
        'business_id', 'user_id', 'customer_id', 'total_amount',
        'amount_paid', 'amount_owed', 'payment_method', 'pay_mode',
        'settled', 'note', 'transacted_at',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
        'amount_paid' => 'decimal:2',
        'amount_owed' => 'decimal:2',
        'settled' => 'boolean',
        'transacted_at' => 'datetime',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(SaleItem::class, 'sale_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'customer_id');
    }

    #[Override]
    public function uniqueIds(): array
    {
        return ['id'];
    }
}
