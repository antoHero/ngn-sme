<?php

use App\Domains\Billing\Http\Controllers\SubscriptionController;
use App\Domains\CRM\Http\Controllers\CustomerController;
use App\Domains\Inventory\Http\Controllers\ProductController;
use App\Domains\Operations\Http\Controllers\BranchController;
use App\Domains\Operations\Http\Controllers\StaffController;
use App\Domains\Operations\Http\Controllers\SupplierController;
use App\Domains\Reporting\Http\Controllers\ReportController;
use App\Domains\Sales\Http\Controllers\SaleController;
use App\Domains\Sync\Http\Controllers\SyncController;
use App\Http\Controllers\DashboardController;
use App\Shared\Middleware\EnsureBusinessScope;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// ── Public / Auth ──────────────────────────────────────────────────────────
Route::get('/', function () {
    return Inertia::render('auth/login', [
        'canResetPassword' => Features::enabled(Features::resetPasswords()),
        'status' => request()->session()->get('status'),
    ]);
})->name('home');

// Password reset success page (redirected to by custom Fortify response)
Route::get('/password/reset/success', fn () => Inertia::render('auth/reset-success'))
    ->name('password.reset.success');
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('/onboarding', 'welcome')->name('onboarding.create');
});

// ── Authenticated + Business-scoped ────────────────────────────────────────
Route::middleware(['auth', 'verified', EnsureBusinessScope::class])->group(function () {

    // Dashboard
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    // Inventory
    Route::get('/inventory', [ProductController::class, 'index'])->name('inventory.index');

    // POS / Sales
    Route::get('/pos', [SaleController::class, 'index'])->name('pos.index');

    // CRM
    Route::get('/customers', [CustomerController::class, 'index'])->name('customers.index');

    // Operations
    Route::get('/suppliers', [SupplierController::class, 'index'])->name('suppliers.index');
    Route::get('/staff', [StaffController::class, 'index'])->name('staff.index');
    Route::get('/branches', [BranchController::class, 'index'])->name('branches.index');

    // Reports
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');

    // Billing / Plans
    Route::get('/plans', [SubscriptionController::class, 'index'])->name('plans.index');
    Route::post('/plans/upgrade', [SubscriptionController::class, 'upgrade'])->name('plans.upgrade');

    // Settings / Profile (using existing Fortify/Chisel pages)
    Route::inertia('/profile', 'settings/profile')->name('profile.index');
    Route::inertia('/settings', 'settings/appearance')->name('settings.index');
    Route::inertia('/support', 'support/index')->name('support.index');
    Route::inertia('/api-access', 'api/index')->name('api.index');
    Route::inertia('/activity', 'activity/index')->name('activity.index');

    // Inventory
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::patch('/products/{id}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{id}', [ProductController::class, 'destroy'])->name('products.destroy');

    // Sales
    Route::post('/sales', [SaleController::class, 'store'])->name('sales.store');

    // Customers
    Route::post('/customers', [CustomerController::class, 'store'])->name('customers.store');
    Route::post('/customers/{id}/payment', [CustomerController::class, 'recordPayment'])->name('customers.payment');

    // Suppliers
    Route::post('/suppliers', [SupplierController::class, 'store'])->name('suppliers.store');

    // Staff
    Route::post('/staff', [StaffController::class, 'store'])->name('staff.store');
    Route::patch('/staff/{id}/toggle', [StaffController::class, 'toggle'])->name('staff.toggle');

    // Branches
    Route::post('/branches', [BranchController::class, 'store'])->name('branches.store');
    // ── JSON / AJAX endpoints ──────────────────────────────────────
    Route::prefix('api')->name('api.')->group(function () {


        // Reports (JSON for dynamic date picks)

        // Offline Sync
        Route::get('/sync/pull', [SyncController::class, 'pull'])->name('sync.pull');
        Route::post('/sync/push', [SyncController::class, 'push'])->name('sync.push');
    });
});

require __DIR__.'/settings.php';
