<?php

declare(strict_types=1);

namespace App\Domains\Reporting\Services;

use App\Domains\Sales\Models\Sale;
use App\Shared\Services\BaseService;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class ReportingService extends BaseService
{
    public function pnl(Carbon $from, Carbon $to): array
    {
        $sales = Sale::forBusiness($this->businessId)
            ->with('items')
            ->whereBetween('transacted_at', [$from->startOfDay(), $to->endOfDay()])
            ->get();

        $revenue = $sales->sum('total_amount');
        $cogs = $sales->flatMap->items->sum(fn ($i) => $i->cost_price * $i->qty);
        $profit = $revenue - $cogs;

        return [
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'revenue' => round((float) $revenue, 2),
            'cogs' => round((float) $cogs, 2),
            'gross_profit' => round((float) $profit, 2),
            'margin_pct' => $revenue > 0 ? round(($profit / $revenue) * 100, 2) : 0,
            'transaction_count' => $sales->count(),
            'daily' => $this->dailyBreakdown($sales, $from, $to),
            'top_products' => $this->topProducts($sales),
        ];
    }

    private function dailyBreakdown(Collection $sales, Carbon $from, Carbon $to): array
    {
        $byDay = $sales->groupBy(fn ($s) => Carbon::parse($s->transacted_at)->toDateString());
        $result = [];
        $cursor = $from->copy();
        while ($cursor->lte($to)) {
            $date = $cursor->toDateString();
            $daySales = $byDay->get($date, collect());
            $result[] = [
                'date' => $date,
                'revenue' => round((float) $daySales->sum('total_amount'), 2),
                'profit' => round((float) $daySales->flatMap->items->sum(fn ($i) => ($i->selling_price - $i->cost_price) * $i->qty), 2),
            ];
            $cursor->addDay();
        }

        return $result;
    }

    private function topProducts(Collection $sales): array
    {
        return $sales->flatMap->items
            ->groupBy('product_name')
            ->map(fn ($lines, $name) => [
                'name' => $name,
                'revenue' => round((float) $lines->sum(fn ($i) => $i->selling_price * $i->qty), 2),
                'qty' => round((float) $lines->sum('qty'), 2),
            ])
            ->sortByDesc('revenue')
            ->values()
            ->take(10)
            ->toArray();
    }
}
