<?php

declare(strict_types=1);

namespace App\Shared\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Guards authenticated routes: ensures the user belongs to a business.
 * New users who completed registration but have no business are redirected to onboarding.
 */
class EnsureBusinessScope
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return redirect()->route('login');
        }

        if ($user->business_id === null && ! $request->routeIs('onboarding.*')) {
            return redirect()->route('onboarding.create');
        }

        return $next($request);
    }
}
