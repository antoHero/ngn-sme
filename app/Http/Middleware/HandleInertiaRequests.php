<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Domains\Billing\Models\Subscription;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Shares auth, subscription, plans config, and flash with every Inertia page.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $sub = null;

        if ($user?->business_id) {
            $sub = Subscription::where('business_id', $user->business_id)->first();
        }

        $planKey = $sub?->plan ?? 'free';

        return [
            ...parent::share($request),
            'name' => config('app.name', 'SwiftStock'),
            'auth' => [
                'user' => $user?->load('business'),
            ],
            'subscription' => $user ? [
                'plan' => $planKey,
                'since' => $sub?->since?->toDateString(),
                'status' => $sub?->status ?? 'active',
                'features' => config("billing.plans.{$planKey}.features", []),
                'limits' => config("billing.plans.{$planKey}.limits", []),
            ] : null,
            'plans' => config('billing.plans'),
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
            'notification' => session('notification'),
        ];
    }
}
