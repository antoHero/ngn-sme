<?php

declare(strict_types=1);

namespace App\Domains\Operations\Models;

use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Branch extends Model
{
    use BelongsToBusiness, HasUuids, SoftDeletes;

    protected $table = 'branches';

    protected $fillable = ['business_id', 'name', 'address', 'active'];

    protected $casts = ['active' => 'boolean'];
}
