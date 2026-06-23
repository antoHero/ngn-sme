import axios from 'axios';
import { db } from './db';
import type { DBProduct, DBCustomer, DBSupplier, DBStaff } from './db';

type SyncStatus = 'idle' | 'syncing' | 'error' | 'offline';

let status: SyncStatus = 'idle';
const listeners = new Set<(s: SyncStatus) => void>();

export function onSyncStatus(fn: (s: SyncStatus) => void): () => void {
    listeners.add(fn);

    return () => listeners.delete(fn);
}

function setStatus(s: SyncStatus): void {
    status = s;
    listeners.forEach((fn) => fn(s));
}

export function getSyncStatus(): SyncStatus {
    return status;
}

// ── Push pending operations to server ──────────────────────────────────────

export async function pushQueue(): Promise<void> {
    const pending = await db.syncQueue.orderBy('id').limit(50).toArray();

    if (!pending.length) {
        return
    }

    setStatus('syncing');

    try {
        const res = await axios.post('/api/sync/push', { operations: pending });
        const { accepted, rejected } = res.data as {
            accepted: { client_id: string; server_id: string }[];
            rejected: { client_id: string; error: string }[];
        };

        // Remove accepted ops from queue
        const acceptedIds = new Set(accepted.map((a) => a.client_id));
        await db.syncQueue
            .where('client_id')
            .anyOf([...acceptedIds])
            .delete();

        // Mark accepted sales + products as synced
        for (const a of accepted) {
            await db.sales.update(a.client_id, { _synced: true }).catch(() => {});
            await db.products.update(a.client_id, { _synced: true }).catch(() => {});
        }

        // Increment attempt counter on rejected
        for (const r of rejected) {
            const item = await db.syncQueue.where('client_id').equals(r.client_id).first();

            if (item?.id !== undefined) {
                await db.syncQueue.update(item.id, {
                    attempts: (item.attempts ?? 0) + 1,
                    last_error: r.error,
                });
            }
        }

        setStatus('idle');
    } catch (err) {
        setStatus(navigator.onLine ? 'error' : 'offline');

        throw err;
    }
}

// ── Pull server changes since last sync ─────────────────────────────────────

export async function pullFromServer(): Promise<void> {
    const settings = await db.settings.get('local');
    const since    = settings?.last_synced_at ?? new Date(0).toISOString();

    setStatus('syncing');

    try {
        const res = await axios.get('/api/sync/pull', { params: { since } });
        const data = res.data as {
            products:  DBProduct[];
            customers: DBCustomer[];
            suppliers: DBSupplier[];
            staff:     DBStaff[];
            pulled_at: string;
        };

        // Products: full replace, not append.
        //
        // The server always returns the complete product list (no cursor filter).
        // Strategy:
        //  1. Preserve any _synced:false rows (created offline, not yet confirmed).
        //  2. Delete all _synced:true rows whose id is NOT in the server response
        //     (they were deleted on the server — e.g. via migrate:fresh or UI delete).
        //  3. Upsert the server rows as _synced:true.
        //
        // This guarantees Dexie.products is always a clean mirror of the server,
        // so the POS never shows phantom products or sells non-existent inventory.
        {
            const serverIds = new Set(data.products.map((p: DBProduct) => p.id));

            // Collect stale confirmed rows to delete.
            const allLocal = await db.products.toArray();
            const staleIds = allLocal
                .filter((p) => p._synced !== false && !serverIds.has(p.id))
                .map((p) => p.id);

            if (staleIds.length) {
                await db.products.bulkDelete(staleIds);
            }

            // Upsert server products, marking them as synced.
            if (data.products.length) {
                await db.products.bulkPut(
                    data.products.map((p: DBProduct) => ({ ...p, _synced: true })),
                );
            }
        }

        if (data.customers.length) {
            await db.customers.bulkPut(data.customers)
        }

        if (data.suppliers.length) {
            await db.suppliers.bulkPut(data.suppliers)
        }

        if (data.staff.length) {
            await db.staff.bulkPut(data.staff)
        }

        // Persist the cursor for next pull
        await db.settings.update('local', { last_synced_at: data.pulled_at });

        setStatus('idle');
    } catch (err) {
        setStatus(navigator.onLine ? 'error' : 'offline');

        throw err;
    }
}

// ── Full sync cycle (push then pull) ────────────────────────────────────────

export async function sync(): Promise<void> {
    if (!navigator.onLine) {
        setStatus('offline');

        return
    }

    await pushQueue()
    await pullFromServer();
}

// ── Enqueue an operation for background sync ─────────────────────────────────

export async function enqueue(
    type: 'sale' | 'product_upsert' | 'customer_upsert' | 'supplier_upsert',
    payload: Record<string, unknown>,
    clientId: string,
): Promise<void> {
    await db.syncQueue.put({
        client_id: clientId,
        type,
        payload,
        created_at: new Date().toISOString(),
        attempts: 0,
    });

    // Fire-and-forget: attempt immediate sync if online
    if (navigator.onLine) {
        sync().catch(() => {});
    }
}

// ── Auto-sync when connection restores ───────────────────────────────────────

if (typeof window !== 'undefined') {
    window.addEventListener('online', () => sync().catch(() => {}));
}
