<?php

declare(strict_types=1);

namespace App\Domains\Reporting\Http\Controllers;

use App\Domains\Reporting\Services\ReportingService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $service = ReportingService::forBusiness($request->user()->business_id);
        $from = $request->date('from', 'Y-m-d') ?? today()->subDays(6);
        $to = $request->date('to', 'Y-m-d') ?? today();

        return Inertia::render('reports/index', [
            'report' => $service->pnl(Carbon::parse($from), Carbon::parse($to)),
            'from' => Carbon::parse($from)->toDateString(),
            'to' => Carbon::parse($to)->toDateString(),
        ]);
    }


}
