<?php

declare(strict_types=1);

namespace App\Domains\CRM\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Customer extends Model
{
    use BelongsToBusiness, HasUuids, SoftDeletes;

    protected $table = 'customers';

    protected $fillable = [
        'business_id', 'name', 'phone', 'email', 'address',
        'total_purchases', 'debt_amount', 'last_seen',
    ];

    protected $casts = [
        'total_purchases' => 'decimal:2',
        'debt_amount' => 'decimal:2',
        'last_seen' => 'datetime',
    ];

    public function creditSales(): HasMany
    {
        return $this->hasMany(CreditSale::class, 'customer_id');
    }

    public function hasDebt(): bool
    {
        return $this->debt_amount > 0;
    }
}
