<?php

declare(strict_types=1);

namespace App\Domains\Operations\Http\Controllers;

use App\Domains\Operations\Models\StaffProfile;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class StaffController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('staff/index', [
            'staff' => StaffProfile::forBusiness($request->user()->business_id)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'  => ['required', 'string', 'max:100'],
            'role'  => ['required', 'in:cashier,manager'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        try {
            StaffProfile::create([
                'id'          => Str::uuid(),
                'business_id' => $request->user()->business_id,
                ...$data,
            ]);

            return Notification::success('Staff member added')->back();
        } catch (Throwable $e) {
            return Notification::error('Could not add staff', $e->getMessage())->back();
        }
    }

    public function toggle(Request $request, string $id): RedirectResponse
    {
        try {
            $staff = StaffProfile::forBusiness($request->user()->business_id)->findOrFail($id);
            $staff->update(['active' => ! $staff->active]);

            $label = $staff->active ? 'activated' : 'deactivated';

            return Notification::success("Staff {$label}", "{$staff->name} has been {$label}.")->back();
        } catch (Throwable $e) {
            return Notification::error('Action failed', $e->getMessage())->back();
        }
    }
}
