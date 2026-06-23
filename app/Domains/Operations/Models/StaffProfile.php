<?php

declare(strict_types=1);

namespace App\Domains\Operations\Models;

use App\Models\User;
use App\Shared\Traits\BelongsToBusiness;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class StaffProfile extends Model
{
    use BelongsToBusiness, HasUuids, SoftDeletes;

    protected $table = 'staff_profiles';

    protected $fillable = [
        'business_id', 'user_id', 'name', 'role', 'phone',
        'invite_email', 'invite_token', 'active',
    ];

    protected $casts = ['active' => 'boolean'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
