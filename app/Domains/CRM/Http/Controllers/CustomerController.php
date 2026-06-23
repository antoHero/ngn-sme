<?php

declare(strict_types=1);

namespace App\Domains\CRM\Http\Controllers;

use App\Domains\CRM\Http\Requests\RecordPaymentRequest;
use App\Domains\CRM\Http\Requests\StoreCustomerRequest;
use App\Domains\CRM\Models\Customer;
use App\Domains\CRM\Services\CustomerService;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $service = CustomerService::forBusiness($request->user()->business_id);

        return Inertia::render('customers/index', [
            'customers' => $service->all(),
        ]);
    }

    public function store(StoreCustomerRequest $request): RedirectResponse
    {
        try {
            $service = CustomerService::forBusiness($request->user()->business_id);
            $service->create($request->validated());

            return Notification::success('Customer added')->back();
        } catch (Throwable $e) {
            return Notification::error('Could not add customer', $e->getMessage())->back();
        }
    }

    public function recordPayment(RecordPaymentRequest $request, string $id): RedirectResponse
    {
        try {
            $service = CustomerService::forBusiness($request->user()->business_id);
            $customer = Customer::forBusiness($request->user()->business_id)->findOrFail($id);
            $service->recordPayment($customer, (float) $request->validated()['amount']);

            return Notification::success('Payment recorded')->back();
        } catch (Throwable $e) {
            return Notification::error('Payment failed', $e->getMessage())->back();
        }
    }
}
