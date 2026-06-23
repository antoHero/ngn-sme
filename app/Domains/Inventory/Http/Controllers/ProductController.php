<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Http\Controllers;

use App\Domains\Inventory\Http\Requests\StoreProductRequest;
use App\Domains\Inventory\Http\Requests\UpdateProductRequest;
use App\Domains\Inventory\Services\InventoryService;
use App\Models\User;
use App\Shared\Support\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $service  = InventoryService::forBusiness($user->business_id);

        // Team count drives the multi-user confirmation step on the frontend.
        $teamCount = User::where('business_id', $user->business_id)->count();

        return Inertia::render('inventory/index', [
            'products'   => $service->all(),
            'team_count' => $teamCount,
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        try {
            $service = InventoryService::forBusiness($request->user()->business_id);
            $service->create($request->validated(), $request->user()->id);

            return Notification::success(
                'Product added',
                'Your new product has been saved to inventory.',
            )->back();
        } catch (Throwable $e) {
            return Notification::error(
                'Could not save product',
                $e->getMessage(),
            )->back();
        }
    }

    public function update(UpdateProductRequest $request, string $id): RedirectResponse
    {
        try {
            $service = InventoryService::forBusiness($request->user()->business_id);
            $product = $service->findOrFail($id);
            $service->update($product, $request->validated(), $request->user()->id);

            return Notification::success(
                'Product updated',
                'Stock and details have been saved.',
            )->back();
        } catch (Throwable $e) {
            return Notification::error('Could not update product', $e->getMessage())->back();
        }
    }

    public function destroy(Request $request, string $id): RedirectResponse
    {
        try {
            $service = InventoryService::forBusiness($request->user()->business_id);
            $product = $service->findOrFail($id);
            $service->delete($product);

            return Notification::success('Product deleted')->back();
        } catch (Throwable $e) {
            return Notification::error('Could not delete product', $e->getMessage())->back();
        }
    }
}
