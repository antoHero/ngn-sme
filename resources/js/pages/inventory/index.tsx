import { Head, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { Pen, Plus, Trash } from 'lucide-react';
import { db } from '@/lib/db';
import { fmt, fmtShort } from '@/lib/utils';
import type { Product, SharedData } from '@/types';
import { Button } from '@/components/ui/button';
import AddStockModal from '@/components/inventory/AddStockModal';

interface Props {
    products: Product[];
    /** Number of users in this business — drives the multi-user confirmation step. */
    team_count: number;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InventoryPage({
    products: initial,
    team_count,
}: Props) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { subscription } = usePage<SharedData>().props;

    /** Server-confirmed products (authoritative). */
    const [products, setProducts] = useState<Product[]>(initial);

    /**
     * Products written to Dexie while offline (_synced: false) that are not yet
     * present in the server list.  Merged into the display list so the user can
     * see them immediately without waiting for sync.
     */
    const [offlineProducts, setOfflineProducts] = useState<Product[]>([]);

    /**
     * Reconcile Dexie with the authoritative server list (called when online).
     *
     * `pullFromServer` is cursor-based and uses bulkPut — it never removes records.
     * When the server deletes products (or after `migrate:fresh`), Dexie is left
     * with orphaned rows that no longer exist on the server.
     *
     * Strategy:
     *  1. Delete every Dexie product whose _synced !== false AND whose id is NOT
     *     in the server list — those are server-deleted orphans.
     *  2. Upsert the server list into Dexie so it stays warm for offline reads.
     *
     * Only runs when online so we never wipe valid offline-pending records based
     * on a stale server snapshot.
     */
    const reconcileDexieWithServer = useCallback(async (serverList: Product[]) => {
        if (!navigator.onLine) {
            return
        }

        const serverIds = new Set(serverList.map((p) => p.id));

        // Remove confirmed Dexie records that are no longer on the server.
        const allDexie = await db.products.toArray();
        const orphans = allDexie
            .filter((p) => p._synced !== false && !serverIds.has(p.id))
            .map((p) => p.id);

        if (orphans.length) {
            await db.products.bulkDelete(orphans)
        }

        // Upsert current server products so Dexie is warm for offline reads.
        if (serverList.length) {
            await db.products.bulkPut(
                serverList.map((p) => ({
                    id: p.id,
                    business_id: p.business_id,
                    name: p.name,
                    unit: p.unit,
                    cost_price: p.cost_price,
                    selling_price: p.selling_price,
                    quantity: p.quantity,
                    low_stock_threshold: p.low_stock_threshold,
                    emoji: p.emoji,
                    barcode: p.barcode,
                    // sub_unit: server sends array; DBProduct expects single object | null
                    sub_unit: p.sub_unit?.[0] ?? null,
                    updated_at: p.updated_at,
                    deleted_at: p.deleted_at,
                    _synced: true,
                })),
            );
        }
    }, []);

    /**
     * Load unsynced Dexie records and remove any whose id already exists in
     * `serverList` (meaning they've been confirmed by the server).
     */
    const loadOfflineProducts = useCallback(async (serverList: Product[]) => {
        const serverIds = new Set(serverList.map((p) => p.id));
        const pending = await db.products
            .filter((p) => p._synced === false)
            .toArray();
        setOfflineProducts(
            pending
                .filter((p) => !serverIds.has(p.id))
                .map(
                    (p) =>
                        ({
                            id: p.id,
                            business_id: p.business_id,
                            name: p.name,
                            unit: p.unit,
                            cost_price: p.cost_price,
                            selling_price: p.selling_price,
                            quantity: p.quantity,
                            low_stock_threshold: p.low_stock_threshold,
                            emoji: p.emoji,
                            barcode: p.barcode,
                            updated_at: p.updated_at,
                        }) satisfies Product,
                ),
        );
    }, []);

    // Sync server list → local state, reconcile Dexie, refresh offline queue.
    useEffect(() => {
        setProducts(initial);
        void reconcileDexieWithServer(initial);
        void loadOfflineProducts(initial);
    }, [initial, reconcileDexieWithServer, loadOfflineProducts]);

    // Initial offline load on mount (reconcile also fires via the effect above).
    useEffect(() => {
        void loadOfflineProducts(initial);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<'all' | 'low' | 'ok'>('all');
    const [modal, setModal] = useState<{
        open: boolean;
        editing?: Product | null;
    }>({ open: false });

    /** All products shown in the list: server-confirmed + pending offline. */
    const allProducts = [...products, ...offlineProducts];
    const offlineIds = new Set(offlineProducts.map((p) => p.id));

    let items = allProducts.filter(
        (i) => !query || i.name.toLowerCase().includes(query.toLowerCase()),
    );

    if (filter === 'low') {
        items = items.filter((i) => i.quantity <= i.low_stock_threshold);
    }

    if (filter === 'ok') {
        items = items.filter((i) => i.quantity > i.low_stock_threshold);
    }

    const totalCost = allProducts.reduce(
        (a, i) => a + i.quantity * i.cost_price,
        0,
    );
    const totalSell = allProducts.reduce(
        (a, i) => a + i.quantity * i.selling_price,
        0,
    );
    const lowCount = allProducts.filter(
        (i) => i.quantity <= i.low_stock_threshold,
    ).length;

    function deleteProduct(id: string) {
        if (!confirm('Delete this product?')) {
            return;
        }

        router.delete(`/products/${id}`, {
            preserveScroll: true,
            only: ['products'],
            // useEffect handles state update from server; no manual setProducts needed.
        });
    }

    return (
        <>
            <Head title="Inventory" />
            <div className="flex h-full flex-col">
                {/* Toolbar */}
                <div className="flex-shrink-0 border-b border-slate-100 bg-white px-4 py-4 md:px-8 md:py-5">
                    <div className="mb-4 hidden items-center justify-between md:flex">
                        <h2 className="text-xl font-black text-slate-800">
                            Inventory
                        </h2>
                        <Button
                            style={{
                                background: '#FFE01B',
                                padding: '10px 24px',
                                color: '#0C0C0C',
                                fontWeight: 600,
                            }}
                            onClick={() => setModal({ open: true })}
                            className="mt-4 h-[47px] cursor-pointer hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90"
                        >
                            <Plus /> Add Product
                        </Button>
                    </div>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400">
                                🔍
                            </span>
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search products…"
                                className="w-full rounded-sm bg-slate-100 py-2.5 pr-4 pl-9 text-sm outline-none focus:ring-2 focus:ring-emerald-300"
                            />
                        </div>
                        <div className="flex gap-1.5">
                            {(['all', 'low', 'ok'] as const).map((k) => (
                                <button
                                    key={k}
                                    onClick={() => setFilter(k)}
                                    className={`rounded-sm px-3 py-2.5 text-xs font-bold ${filter === k ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'}`}
                                >
                                    {k === 'all'
                                        ? 'All'
                                        : k === 'low'
                                          ? 'Low'
                                          : 'OK'}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setModal({ open: true })}
                            className="rounded-sm bg-emerald-500 px-3 py-2.5 text-sm font-bold text-white md:hidden"
                        >
                            +
                        </button>
                    </div>

                    {/* Summary chips */}
                    <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5">
                        {[
                            [
                                `${allProducts.length} Products`,
                                'bg-slate-100 text-slate-600',
                            ],
                            [`${lowCount} Low`, 'bg-red-50 text-red-600'],
                            [
                                `Cost: ${fmtShort(totalCost)}`,
                                'bg-slate-100 text-slate-800',
                            ],
                            [
                                `Value: ${fmtShort(totalSell)}`,
                                'bg-emerald-50 text-emerald-700',
                            ],
                        ].map(([t, cls]) => (
                            <span
                                key={t}
                                className={`flex-none rounded-sm px-3 py-1.5 text-xs font-bold ${cls}`}
                            >
                                {t}
                            </span>
                        ))}
                        {offlineProducts.length > 0 && (
                            <span className="flex-none rounded-sm bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-600">
                                ⏳ {offlineProducts.length} pending sync
                            </span>
                        )}
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto px-4 py-4 md:px-8">
                    {items.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                            <span className="text-5xl">
                                {allProducts.length === 0 ? '📦' : '🔍'}
                            </span>
                            <div className="text-lg font-black text-slate-700">
                                {allProducts.length === 0
                                    ? 'No products yet'
                                    : 'No results'}
                            </div>
                            <div className="text-sm text-slate-400">
                                {allProducts.length === 0
                                    ? 'Add your first product to get started'
                                    : 'Try a different search'}
                            </div>
                            {allProducts.length === 0 && (
                                <Button
                                    style={{
                                        background: '#FFE01B',
                                        padding: '10px 24px',
                                        color: '#0C0C0C',
                                        fontWeight: 600,
                                    }}
                                    onClick={() => setModal({ open: true })}
                                    className="mt-4 h-[47px] cursor-pointer hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90"
                                >
                                    <Plus /> Add Product
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden md:block">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-xs font-black tracking-widest text-slate-400 uppercase">
                                            <th className="pb-3 text-left">
                                                Product
                                            </th>
                                            <th className="pb-3 text-right">
                                                Cost
                                            </th>
                                            <th className="pb-3 text-right">
                                                Sell Price
                                            </th>
                                            <th className="pb-3 text-right">
                                                Margin
                                            </th>
                                            <th className="pb-3 text-right">
                                                Stock
                                            </th>
                                            <th className="pb-3 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item) => {
                                            const isLow =
                                                item.quantity <=
                                                item.low_stock_threshold;
                                            const isPending = offlineIds.has(
                                                item.id,
                                            );
                                            const margin =
                                                item.selling_price > 0
                                                    ? (
                                                          ((item.selling_price -
                                                              item.cost_price) /
                                                              item.selling_price) *
                                                          100
                                                      ).toFixed(1)
                                                    : '0';

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className={`group border-b border-slate-50 transition-colors hover:bg-slate-50/60 ${isPending ? 'opacity-60' : ''}`}
                                                >
                                                    <td className="py-4">
                                                        <div className="text-sm font-bold text-slate-800">
                                                            {item.name}
                                                            {isPending && (
                                                                <span className="ml-2 rounded-sm bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                                                                    ⏳ Syncing
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-slate-400">
                                                            {item.unit}
                                                        </div>
                                                    </td>
                                                    <td className="py-4 text-right text-sm font-semibold text-slate-600">
                                                        {fmt(item.cost_price)}
                                                    </td>
                                                    <td className="py-4 text-right text-sm font-black text-slate-800">
                                                        {fmt(
                                                            item.selling_price,
                                                        )}
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        <span className="rounded-sm bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                                                            {margin}%
                                                        </span>
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        <span
                                                            className={`text-sm font-black ${isLow ? 'text-red-600' : 'text-slate-800'}`}
                                                        >
                                                            {item.quantity}
                                                        </span>
                                                        <span className="text-xs font-normal text-slate-400">
                                                            {' '}
                                                            {item.unit}s
                                                        </span>
                                                        {isLow && (
                                                            <div className="text-xs text-red-500">
                                                                {' '}
                                                                Low
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        {!isPending && (
                                                            <div className="flex justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                                                                <button
                                                                    onClick={() =>
                                                                        setModal(
                                                                            {
                                                                                open: true,
                                                                                editing:
                                                                                    item,
                                                                            },
                                                                        )
                                                                    }
                                                                    className="rounded-sm bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-blue-100"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() =>
                                                                        deleteProduct(
                                                                            item.id,
                                                                        )
                                                                    }
                                                                    className="rounded-sm bg-red-50 px-3 py-1.5 text-xs font-bold text-red-500 hover:bg-red-100"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="space-y-0 md:hidden">
                                {items.map((item, idx) => {
                                    const isLow =
                                        item.quantity <=
                                        item.low_stock_threshold;
                                    const isPending = offlineIds.has(item.id);

                                    return (
                                        <div
                                            key={item.id}
                                            className={`flex items-center gap-3 border-x border-b border-slate-200 bg-white px-4 py-3.5 ${idx === 0 ? 'rounded-t-sm border-t' : ''} ${idx === items.length - 1 ? 'rounded-b-sm' : ''} ${isPending ? 'opacity-60' : ''}`}
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="truncate text-sm font-bold text-slate-800">
                                                    {item.name}
                                                    {isPending && (
                                                        <span className="ml-2 rounded-sm bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                                                            ⏳
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-slate-400">
                                                    {fmt(item.cost_price)} cost
                                                    · {fmt(item.selling_price)}{' '}
                                                    sell
                                                </div>
                                            </div>
                                            <div className="flex-shrink-0 text-right">
                                                <div
                                                    className={`text-sm font-black ${isLow ? 'text-red-600' : 'text-slate-800'}`}
                                                >
                                                    {item.quantity}
                                                </div>
                                                {isLow ? (
                                                    <div className="text-xs text-red-500">
                                                         Low
                                                    </div>
                                                ) : (
                                                    <div className="text-xs text-slate-400">
                                                        {item.unit}s
                                                    </div>
                                                )}
                                            </div>
                                            {!isPending && (
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() =>
                                                            setModal({
                                                                open: true,
                                                                editing: item,
                                                            })
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-sm bg-slate-100 text-sm"
                                                    >
                                                        <Pen className="size-6" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            deleteProduct(
                                                                item.id,
                                                            )
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-sm bg-red-50 text-sm"
                                                    >
                                                        <Trash className="size-6" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {modal.open && (
                <AddStockModal
                    editing={modal.editing}
                    onClose={() => setModal({ open: false })}
                    isMultiUser={team_count > 2}
                    onSaved={() => {
                        // Close the modal.
                        // - Online: useEffect fires after Inertia refreshes `products` prop.
                        // - Offline: loadOfflineProducts is called here to show the pending item.
                        setModal({ open: false });

                        if (!navigator.onLine) {
                            void loadOfflineProducts(products);
                        }
                    }}
                />
            )}
        </>
    );
}
