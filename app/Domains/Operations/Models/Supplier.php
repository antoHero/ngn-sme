<?php

declare(strict_types=1);

namespace App\Domains\Operations\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Supplier extends Model
{
    use BelongsToBusiness, HasUuids, SoftDeletes;

    protected $table = 'suppliers';

    protected $fillable = [
        'business_id', 'name', 'contact', 'category', 'outstanding', 'last_delivery',
    ];

    protected $casts = [
        'outstanding' => 'decimal:2',
        'last_delivery' => 'datetime',
    ];
}
