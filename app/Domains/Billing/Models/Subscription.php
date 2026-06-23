<?php

declare(strict_types=1);

namespace App\Domains\Billing\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Subscription extends Model
{
    use BelongsToBusiness, HasUuids;

    protected $table = 'subscriptions';

    protected $fillable = ['business_id', 'plan', 'since', 'expires_at', 'status'];

    protected $casts = [
        'since' => 'date',
        'expires_at' => 'date',
    ];

    public function payments(): HasMany
    {
        return $this->hasMany(SubscriptionPayment::class, 'subscription_id');
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /** Features allowed by the current plan */
    public function features(): array
    {
        return config("billing.plans.{$this->plan}.features", []);
    }
}
