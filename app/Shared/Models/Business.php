<?php

declare(strict_types=1);

namespace App\Shared\Models;

use App\Domains\Billing\Models\Subscription;
use App\Domains\CRM\Models\Customer;
use App\Domains\Inventory\Models\Product;
use App\Domains\Operations\Models\Branch;
use App\Domains\Operations\Models\StaffProfile;
use App\Domains\Operations\Models\Supplier;
use App\Domains\Sales\Models\Sale;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * The root tenant model. Every resource in the system belongs to a Business.
 *
 * @property string $id
 * @property string $name
 * @property string $type
 * @property string|null $address
 * @property string|null $state
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $logo
 */
class Business extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'businesses';

    protected $fillable = [
        'name',
        'type',
        'address',
        'state',
        'phone',
        'email',
        'logo',
    ];

    // ── Relationships ────────────────────────────────────────────

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'business_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'business_id');
    }

    public function sales(): HasMany
    {
        return $this->hasMany(Sale::class, 'business_id');
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class, 'business_id');
    }

    public function suppliers(): HasMany
    {
        return $this->hasMany(Supplier::class, 'business_id');
    }

    public function staff(): HasMany
    {
        return $this->hasMany(StaffProfile::class, 'business_id');
    }

    public function branches(): HasMany
    {
        return $this->hasMany(Branch::class, 'business_id');
    }

    public function subscription(): HasOne
    {
        return $this->hasOne(Subscription::class, 'business_id');
    }
}
