<?php

declare(strict_types=1);

namespace App\Domains\Sales\Http\Controllers;

use App\Domains\Sales\Http\Requests\StoreSaleRequest;
use App\Domains\Sales\Services\SaleService;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SaleController extends Controller
{
    public function index(Request $request): Response
    {
        $service = SaleService::forBusiness($request->user()->business_id);

        return Inertia::render('pos/index', [
            'recentSales' => $service->recent(30),
        ]);
    }

    public function store(StoreSaleRequest $request): RedirectResponse
    {
        try {
            $service = SaleService::forBusiness($request->user()->business_id);
            $service->record(
                $request->validated(),
                $request->validated()['items'],
                $request->user()->id,
            );

            return Notification::success('Sale recorded', 'Transaction saved successfully.')->back();
        } catch (Throwable $e) {
            return Notification::error('Sale failed', $e->getMessage())->back();
        }
    }
}
