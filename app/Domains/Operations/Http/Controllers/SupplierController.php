<?php

declare(strict_types=1);

namespace App\Domains\Operations\Http\Controllers;

use App\Domains\Operations\Models\Supplier;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SupplierController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('suppliers/index', [
            'suppliers' => Supplier::forBusiness($request->user()->business_id)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'        => ['required', 'string', 'max:120'],
            'contact'     => ['nullable', 'string', 'max:20'],
            'category'    => ['nullable', 'string', 'max:60'],
            'outstanding' => ['nullable', 'numeric', 'min:0'],
        ]);

        try {
            Supplier::create([
                'id'          => Str::uuid(),
                'business_id' => $request->user()->business_id,
                ...$data,
            ]);

            return Notification::success('Supplier added')->back();
        } catch (Throwable $e) {
            return Notification::error('Could not add supplier', $e->getMessage())->back();
        }
    }
}
