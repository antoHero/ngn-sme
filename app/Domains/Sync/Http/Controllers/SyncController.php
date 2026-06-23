<?php

declare(strict_types=1);

namespace App\Domains\Sync\Http\Controllers;

use App\Domains\CRM\Models\Customer;
use App\Domains\CRM\Services\CustomerService;
use App\Domains\Inventory\Models\Product;
use App\Domains\Inventory\Services\InventoryService;
use App\Domains\Operations\Models\StaffProfile;
use App\Domains\Operations\Models\Supplier;
use App\Domains\Sales\Services\SaleService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Handles bidirectional sync between the client's IndexedDB (Dexie) and the server.
 *
 * Protocol:
 *   POST /api/sync/push  — client sends its pending operations (delta queue)
 *   GET  /api/sync/pull  — client requests all records updated since last_synced_at
 *
 * Conflict resolution: server-wins on inventory quantities (last DB write via atomic increment).
 * Sales are append-only — no conflicts possible. All entities use UUIDs generated client-side.
 */
class SyncController extends Controller
{
    /**
     * Pull: return all records updated since the client's last sync.
     * The client sends ?since=<ISO timestamp> per entity type.
     */
    public function pull(Request $request): JsonResponse
    {
        $bizId = $request->user()->business_id;
        $since = $request->input('since')
            ? Carbon::parse($request->input('since'))
            : Carbon::now()->subYear(); // first sync: last year

        return response()->json([
            // Products: always return the full list for this business.
            // The client replaces its Dexie product table on every pull — this is the
            // only safe way to detect server-side deletions without a change-log table.
            // For an SME with <5000 products this is fast and avoids stale POS data.
            'products' => Product::forBusiness($bizId)->with('subUnit')->get(),
            // Transactional / relational data remains cursor-based (incremental).
            'customers' => Customer::forBusiness($bizId)->where('updated_at', '>', $since)->get(),
            'suppliers' => Supplier::forBusiness($bizId)->where('updated_at', '>', $since)->get(),
            'staff' => StaffProfile::forBusiness($bizId)->where('updated_at', '>', $since)->get(),
            'pulled_at' => now()->toISOString(),
        ]);
    }

    /**
     * Push: accept a batch of client operations.
     * Each operation: { type: 'sale'|'product_upsert'|'customer_upsert', payload: {...} }
     *
     * Returns { accepted: [], rejected: [], server_state: {} } so the client
     * can reconcile its local IndexedDB with the canonical server state.
     */
    public function push(Request $request): JsonResponse
    {
        $bizId = $request->user()->business_id;
        $userId = $request->user()->id;
        $ops = $request->input('operations', []);
        $accepted = [];
        $rejected = [];

        DB::transaction(function () use ($ops, $bizId, $userId, &$accepted, &$rejected) {
            foreach ($ops as $op) {
                try {
                    $result = match ($op['type'] ?? '') {
                        'sale' => $this->applySale($op['payload'], $bizId, $userId),
                        'product_upsert' => $this->applyProductUpsert($op['payload'], $bizId, $userId),
                        'customer_upsert' => $this->applyCustomerUpsert($op['payload'], $bizId),
                        default => throw new \InvalidArgumentException('Unknown op: '.$op['type']),
                    };
                    $accepted[] = ['client_id' => $op['client_id'] ?? null, 'server_id' => $result];
                } catch (\Throwable $e) {
                    $rejected[] = ['client_id' => $op['client_id'] ?? null, 'error' => $e->getMessage()];
                }
            }
        });

        return response()->json([
            'accepted' => $accepted,
            'rejected' => $rejected,
            'pushed_at' => now()->toISOString(),
        ]);
    }

    private function applySale(array $payload, string $bizId, string $userId): string
    {
        $service = SaleService::forBusiness($bizId);
        $sale = $service->record($payload, $payload['items'] ?? [], $userId);

        return $sale->id;
    }

    private function applyProductUpsert(array $payload, string $bizId, int $userId): string
    {
        $service = InventoryService::forBusiness($bizId);
        $existing = Product::forBusiness($bizId)->find($payload['id'] ?? null);

        if ($existing) {
            $updated = $service->update($existing, $payload, $userId);

            return $updated->id;
        }

        $created = $service->create($payload, $userId);

        return $created->id;
    }

    private function applyCustomerUpsert(array $payload, string $bizId): string
    {
        $existing = Customer::forBusiness($bizId)->find($payload['id'] ?? null);

        if ($existing) {
            $existing->update(Arr::only($payload, ['name', 'phone', 'email', 'address', 'avatar']));

            return $existing->id;
        }

        $service = CustomerService::forBusiness($bizId);
        $customer = $service->create($payload);

        return $customer->id;
    }
}
