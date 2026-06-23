<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domains\Billing\Models\Subscription;
use App\Domains\Inventory\Models\Product;
use App\Domains\Sales\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $bizId = $request->user()->business_id;
        $today = today();

        $todaySales = Sale::forBusiness($bizId)
            ->with('items')
            ->whereDate('transacted_at', $today)
            ->get();



        $lowStock = Product::forBusiness($bizId)
            ->whereRaw('quantity <= low_stock_threshold')
            ->get();

        $recentSales = Sale::forBusiness($bizId)
            ->with(['items', 'customer'])
            ->latest('transacted_at')
            ->limit(5)
            ->get();

        $subscription = Subscription::where('business_id', $bizId)->first();

        $todayRevenue = $todaySales->sum('total_amount');
        $todayProfit = $todaySales->flatMap->items
            ->sum(fn ($i) => ($i->selling_price - $i->cost_price) * $i->qty);

        $allSales = Sale::forBusiness($bizId)->with('items')->get();
        $totalRev = $allSales->sum('total_amount');
        $totalProfit = $allSales->flatMap->items
            ->sum(fn ($i) => ($i->selling_price - $i->cost_price) * $i->qty);

        return Inertia::render('dashboard', [
            'todayRevenue' => round((float) $todayRevenue, 2),
            'todayProfit' => round((float) $todayProfit, 2),
            'todayTxCount' => $todaySales->count(),
            'totalRevenue' => round((float) $totalRev, 2),
            'totalProfit' => round((float) $totalProfit, 2),
            'totalTxCount' => $allSales->count(),
            'inventoryCount' => Product::forBusiness($bizId)->count(),
            'lowStockItems' => $lowStock,
            'recentSales' => $recentSales,
            'subscription' => $subscription,
            'plans' => config('billing.plans'),
        ]);
    }
}
