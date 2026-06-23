<?php

declare(strict_types=1);

namespace App\Domains\CRM\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CreditSale extends Model
{
    use BelongsToBusiness, HasUuids;

    protected $table = 'credit_sales';

    protected $fillable = [
        'business_id', 'customer_id', 'sale_id', 'amount',
        'paid', 'owed', 'settled', 'pay_mode', 'sale_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'paid' => 'decimal:2',
        'owed' => 'decimal:2',
        'settled' => 'boolean',
        'sale_date' => 'datetime',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
