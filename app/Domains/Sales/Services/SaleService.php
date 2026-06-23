<?php

declare(strict_types=1);

namespace App\Domains\Sales\Services;

use App\Domains\CRM\Models\CreditSale;
use App\Domains\CRM\Models\Customer;
use App\Domains\Inventory\Models\Product;
use App\Domains\Inventory\Services\InventoryService;
use App\Domains\Sales\Models\Sale;
use App\Domains\Sales\Models\SaleItem;
use App\Shared\Services\BaseService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Sales are append-only — never mutated after creation.
 * Inventory is reduced via delta movements to prevent concurrent overwrites.
 */
class SaleService extends BaseService
{
    /**
     * Record a completed sale with all its items.
     *
     * @param  array<string, mixed>  $data
     * @param  array<int, array<string, mixed>>  $items  Cart line items
     */
    public function record(array $data, array $items, ?int $userId = null): Sale
    {
        return DB::transaction(function () use ($data, $items, $userId): Sale {
            $totalAmount = collect($items)->sum(fn ($i) => $i['selling_price'] * $i['qty']);
            $amountPaid = $data['pay_mode'] === 'full'
                ? $totalAmount
                : (float) ($data['amount_paid'] ?? 0);
            $amountOwed = $totalAmount - $amountPaid;

            $sale = Sale::create([
                // 'id' => $data['id'] ?? Str::uuid(), // allow offline-generated UUID
                'business_id' => $this->businessId,
                'user_id' => $userId,
                'customer_id' => $data['customer_id'] ?? null,
                'total_amount' => $totalAmount,
                'amount_paid' => $amountPaid,
                'amount_owed' => $amountOwed,
                'payment_method' => $data['payment_method'] ?? 'cash',
                'pay_mode' => $data['pay_mode'] ?? 'full',
                'settled' => $amountOwed <= 0,
                'note' => $data['note'] ?? null,
                'transacted_at' => $data['transacted_at'] ?? now(),
            ]);

            $invService = InventoryService::forBusiness($this->businessId);

            foreach ($items as $item) {
                SaleItem::create([
                    'id' => Str::uuid(),
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'] ?? null,
                    'product_name' => $item['name'],
                    'qty' => $item['qty'],
                    'sell_unit' => $item['sell_unit'],
                    'stock_unit' => $item['stock_unit'],
                    'deducts_qty' => $item['deducts_qty'] ?? 1,
                    'selling_price' => $item['selling_price'],
                    'cost_price' => $item['cost_price'],
                ]);

                // Reduce stock atomically (delta-based)
                if (! empty($item['product_id'])) {
                    $product = Product::find($item['product_id']);
                    if ($product) {
                        $invService->applyDelta(
                            $product,
                            -(float) ($item['qty'] * ($item['deducts_qty'] ?? 1)),
                            'sale',
                            $userId,
                            'Sale: '.$sale->id,
                            $sale->id,
                        );
                    }
                }
            }

            // Update customer totals & credit record
            if ($data['customer_id'] ?? null) {
                $customer = Customer::find($data['customer_id']);
                if ($customer) {
                    $customer->increment('total_purchases', $totalAmount);
                    $customer->update(['last_seen' => now()]);

                    if ($amountOwed > 0) {
                        $customer->increment('debt_amount', $amountOwed);
                        CreditSale::create([
                            'id' => Str::uuid(),
                            'business_id' => $this->businessId,
                            'customer_id' => $customer->id,
                            'sale_id' => $sale->id,
                            'amount' => $totalAmount,
                            'paid' => $amountPaid,
                            'owed' => $amountOwed,
                            'settled' => false,
                            'pay_mode' => $data['pay_mode'],
                            'sale_date' => $sale->transacted_at,
                        ]);
                    }
                }
            }

            return $sale->load('items');
        });
    }

    public function forToday(): Collection
    {
        return Sale::forBusiness($this->businessId)
            ->with('items')
            ->whereDate('transacted_at', today())
            ->latest('transacted_at')
            ->get();
    }

    public function recent(int $limit = 20): Collection
    {
        return Sale::forBusiness($this->businessId)
            ->with(['items', 'customer'])
            ->latest('transacted_at')
            ->limit($limit)
            ->get();
    }
}
