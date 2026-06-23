<?php

declare(strict_types=1);

namespace App\Domains\Billing\Http\Controllers;

use App\Domains\Billing\Models\Subscription;
use App\Domains\Billing\Models\SubscriptionPayment;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SubscriptionController extends Controller
{
    public function index(Request $request): Response
    {
        $subscription = Subscription::where('business_id', $request->user()->business_id)
            ->with('payments')
            ->firstOrFail();

        return Inertia::render('plans/index', [
            'subscription' => $subscription,
            'plans' => config('billing.plans'),
        ]);
    }

    public function upgrade(Request $request): RedirectResponse
    {
        $request->validate(['plan' => ['required', 'in:free,growth,pro']]);

        try {
            $subscription = Subscription::where('business_id', $request->user()->business_id)->firstOrFail();
            $plan = config("billing.plans.{$request->plan}");

            $subscription->update([
                'plan'   => $request->plan,
                'since'  => now()->toDateString(),
                'status' => 'active',
            ]);

            if ($plan['price'] > 0) {
                SubscriptionPayment::create([
                    'id'              => Str::uuid(),
                    'subscription_id' => $subscription->id,
                    'plan'            => $request->plan,
                    'amount'          => $plan['price'],
                    'payment_date'    => now()->toDateString(),
                    'status'          => 'paid',
                ]);
            }

            $planName = ucfirst((string) $request->plan);

            return Notification::success("Upgraded to {$planName}", 'Your plan has been updated.')->back();
        } catch (Throwable $e) {
            return Notification::error('Upgrade failed', $e->getMessage())->back();
        }
    }
}
