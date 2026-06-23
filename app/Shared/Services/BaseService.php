<?php

declare(strict_types=1);

namespace App\Shared\Services;

/**
 * Base service class for all domain services.
 * Provides the authenticated business_id as a convenience.
 */
abstract class BaseService
{
    protected string $businessId;

    public function __construct(string $businessId)
    {
        $this->businessId = $businessId;
    }

    public static function forBusiness(string $businessId): static
    {
        return new static($businessId);
    }
}
