<?php

declare(strict_types=1);

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Domains\Billing\Models\Subscription;
use App\Models\User;
use App\Shared\Models\Business;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

/**
 * Registers a new user AND creates their Business (tenant) + free Subscription in one transaction.
 * After registration the user lands on the app as a manager on the free plan.
 */
class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'biz_name' => ['required', 'string', 'max:120'],
            'biz_type' => ['nullable', 'string', 'max:60'],
            'biz_phone' => ['nullable', 'string', 'max:20'],
        ])->validate();

        return DB::transaction(function () use ($input): User {
            $business = Business::create([
                'name' => $input['biz_name'],
                'type' => $input['biz_type'] ?? 'provision',
                'phone' => $input['biz_phone'] ?? null,
            ]);

            $user = User::create([
                'name' => $input['name'],
                'email' => $input['email'] ?? null,
                'phone' => $input['phone'] ?? null,
                'password' => $input['password'],
                'business_id' => $business->id,
                'role' => 'manager',
            ]);

            // Provision the free plan automatically
            Subscription::create([
                'business_id' => $business->id,
                'plan' => 'free',
                'since' => now()->toDateString(),
                'status' => 'active',
            ]);

            return $user;
        });
    }
}
