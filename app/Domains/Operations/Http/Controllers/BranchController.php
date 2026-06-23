<?php

declare(strict_types=1);

namespace App\Domains\Operations\Http\Controllers;

use App\Domains\Operations\Models\Branch;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class BranchController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('branches/index', [
            'branches' => Branch::forBusiness($request->user()->business_id)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'    => ['required', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            Branch::create([
                'id'          => Str::uuid(),
                'business_id' => $request->user()->business_id,
                ...$data,
            ]);

            return Notification::success('Branch added')->back();
        } catch (Throwable $e) {
            return Notification::error('Could not add branch', $e->getMessage())->back();
        }
    }
}
