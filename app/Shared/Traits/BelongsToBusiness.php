<?php

declare(strict_types=1);

namespace App\Shared\Traits;

use App\Shared\Models\Business;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Automatically scopes Eloquent models to the authenticated user's business.
 * Add this trait to any domain model that has a business_id column.
 */
trait BelongsToBusiness
{
    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class, 'business_id');
    }

    /**
     * Scope queries to the given business.
     *
     * @param  Builder  $query
     */
    public function scopeForBusiness($query, string $businessId): void
    {
        $query->where($this->getTable().'.business_id', $businessId);
    }
}
