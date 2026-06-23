<?php

declare(strict_types=1);

namespace App\Providers;

use App\Domains\Billing\Models\Subscription;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;

/**
 * Shares global props with every Inertia response:
 *   - auth.user       : authenticated user (with business relationship)
 *   - subscription    : current plan + features (from billing.plans config)
 *   - plans           : full plans config (for Plans page and feature gating)
 */
class InertiaServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Inertia::share([
            'auth' => function () {
                $user = request()->user();
                if (! $user) {
                    return ['user' => null];
                }

                return [
                    'user' => $user->load('business')->only(
                        'id', 'name', 'email', 'role', 'avatar', 'phone', 'business_id', 'business'
                    ),
                ];
            },

            'subscription' => function () {
                $user = request()->user();
                if (! $user?->business_id) {
                    return null;
                }

                $sub = Subscription::where('business_id', $user->business_id)->first();
                if (! $sub) {
                    return ['plan' => 'free', 'features' => config('billing.plans.free.features')];
                }

                return [
                    'plan' => $sub->plan,
                    'since' => $sub->since?->toDateString(),
                    'status' => $sub->status,
                    'features' => config("billing.plans.{$sub->plan}.features", []),
                    'limits' => config("billing.plans.{$sub->plan}.limits", []),
                ];
            },

            'plans' => config('billing.plans'),

            'flash' => function () {
                return [
                    'success' => session('success'),
                    'error' => session('error'),
                ];
            },
        ]);
    }
}
