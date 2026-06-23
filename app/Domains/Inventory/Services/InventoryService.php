<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Services;

use App\Domains\Inventory\Models\Product;
use App\Domains\Inventory\Models\ProductSubUnit;
use App\Domains\Inventory\Models\StockMovement;
use App\Shared\Services\BaseService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * All stock mutations go through applyDelta() — never direct quantity writes.
 * This ensures concurrent team members cannot overwrite each other's changes.
 */
class InventoryService extends BaseService
{
    public function all(): Collection
    {
        return Product::forBusiness($this->businessId)
            ->with('subUnit')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function findOrFail(string $id): Product
    {
        return Product::forBusiness($this->businessId)->with('subUnit')->findOrFail($id);
    }

    /**
     * Create a new product with optional sub-unit.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?int $userId = null): Product
    {
        return DB::transaction(function () use ($data, $userId): Product {
            $product = Product::create([
                'id' => $data['id'] ?? Str::uuid(),
                'business_id' => $this->businessId,
                'name' => $data['name'],
                'unit' => $data['unit'],
                'cost_price' => $data['cost_price'],
                'selling_price' => $data['selling_price'],
                'quantity' => 0,
                'low_stock_threshold' => $data['low_stock_threshold'] ?? 5,
                'emoji' => $data['emoji'] ?? null,
                'barcode' => $data['barcode'] ?? null,
            ]);

            if (! empty($data['sub_unit'])) {
                ProductSubUnit::create([
                    'id' => Str::uuid(),
                    'product_id' => $product->id,
                    'name' => $data['sub_unit']['name'],
                    'ratio' => $data['sub_unit']['ratio'],
                    'selling_price' => $data['sub_unit']['selling_price'],
                ]);
            }

            // Record initial stock as a restock movement
            if (($data['quantity'] ?? 0) > 0) {
                $this->applyDelta($product, (float) $data['quantity'], 'restock', $userId, 'Initial stock');
            }

            return $product->load('subUnit');
        });
    }

    /**
     * Update product details (not quantity — that goes through applyDelta).
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Product $product, array $data, ?int $userId = null): Product
    {
        return DB::transaction(function () use ($product, $data, $userId): Product {
            $product->update([
                'name' => $data['name'] ?? $product->name,
                'unit' => $data['unit'] ?? $product->unit,
                'cost_price' => $data['cost_price'] ?? $product->cost_price,
                'selling_price' => $data['selling_price'] ?? $product->selling_price,
                'low_stock_threshold' => $data['low_stock_threshold'] ?? $product->low_stock_threshold,
                'emoji' => $data['emoji'] ?? $product->emoji,
                'barcode' => $data['barcode'] ?? $product->barcode,
            ]);

            // Update sub-unit
            if (isset($data['sub_unit'])) {
                $product->subUnit()->delete();
                if (! empty($data['sub_unit']['name'])) {
                    ProductSubUnit::create([
                        'id' => Str::uuid(),
                        'product_id' => $product->id,
                        'name' => $data['sub_unit']['name'],
                        'ratio' => $data['sub_unit']['ratio'],
                        'selling_price' => $data['sub_unit']['selling_price'],
                    ]);
                }
            }

            // If quantity_delta is provided (e.g. "add 10 more") apply it
            if (isset($data['quantity_delta']) && $data['quantity_delta'] != 0) {
                $this->applyDelta($product, (float) $data['quantity_delta'], 'restock', $userId, 'Manual adjustment');
            }

            return $product->fresh(['subUnit']);
        });
    }

    /**
     * Apply a stock delta (positive = add, negative = remove).
     * Uses a DB-level increment/decrement to be safe under concurrent writes.
     */
    public function applyDelta(
        Product $product,
        float $delta,
        string $type = 'adjustment',
        ?int $userId = null,
        ?string $reason = null,
        ?string $saleId = null,
    ): StockMovement {
        // Atomic increment at DB level — safe for concurrent team writes
        if ($delta >= 0) {
            $product->increment('quantity', $delta);
        } else {
            $product->decrement('quantity', abs($delta));
        }

        $product->refresh();

        return StockMovement::create([
            'id' => Str::uuid(),
            'business_id' => $this->businessId,
            'product_id' => $product->id,
            'user_id' => $userId,
            'type' => $type,
            'delta' => $delta,
            'quantity_after' => $product->quantity,
            'reason' => $reason,
            'sale_id' => $saleId,
        ]);
    }

    public function delete(Product $product): void
    {
        $product->delete();
    }
}
