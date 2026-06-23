import { Head, usePage, router } from '@inertiajs/react';
import { useState, useCallback, useEffect } from 'react';
import { Search, ShoppingBag, ShoppingBasket, X } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
// import { enqueue } from '@/lib/sync';
import { fmt, uid } from '@/lib/utils';
import type { CartItem, Customer, Product, Sale, SharedData } from '@/types';
import { store } from '@/actions/App/Domains/Sales/Http/Controllers/SaleController';

// Injected via Inertia shared props or page props
interface Props {
    recentSales: Sale[];
}

const PAYMENT_METHODS = [
    ['cash', 'Cash'],
    ['transfer', 'Transfer'],
    ['pos', 'POS'],
] as const;
const PAY_MODES = [
    ['full', 'Full'],
    ['partial', 'Part Pay'],
    ['credit', 'Credit'],
] as const;

function ReceiptOverlay({
    sale,
    bizName,
    onClose,
}: {
    sale: Sale;
    bizName: string;
    onClose: () => void;
}) {
    const phone = sale.customer?.phone?.replace(/\D/g, '');
    const receiptText = [
        '============================',
        bizName.toUpperCase(),
        '============================',
        `Date: ${new Date(sale.transacted_at).toLocaleString()}`,
        `Receipt #: ${sale.id.slice(-6).toUpperCase()}`,
        '----------------------------',
        ...sale.items.map(
            (i) =>
                `${i.product_name ?? i.name} ×${i.qty} (${i.sell_unit}) @ ${fmt(i.selling_price)} = ${fmt(i.selling_price * i.qty)}`,
        ),
        '----------------------------',
        `TOTAL:       ${fmt(sale.total_amount)}`,
        sale.amount_owed > 0 ? `BALANCE:     ${fmt(sale.amount_owed)}` : '',
        '============================',
        'Thank you! · Powered by SwiftStock',
    ]
        .filter(Boolean)
        .join('\n');

    const waLink = phone
        ? `https://wa.me/${phone}?text=${encodeURIComponent(`Receipt from ${bizName}:\n\n${receiptText}`)}`
        : null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 md:items-center md:p-4">
            <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl bg-white md:max-w-sm md:rounded-sm">
                <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <div className="text-sm font-black text-slate-800">
                            Receipt
                        </div>
                        <div className="text-xs text-slate-400">
                            #{sale.id.slice(-6).toUpperCase()}
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-sm bg-slate-100 font-bold text-slate-500"
                    >
                        ✕
                    </button>
                </div>
                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                    <div className="border-b border-dashed border-slate-200 pb-3 text-center">
                        <div className="text-lg font-black tracking-wide text-slate-800 uppercase">
                            {bizName}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                            {new Date(sale.transacted_at).toLocaleString()}
                        </div>
                    </div>
                    <div className="space-y-2">
                        {sale.items.map((item, i) => (
                            <div
                                key={i}
                                className="flex items-start justify-between gap-3"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-semibold text-slate-800">
                                        {item.product_name ?? item.name}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        {item.qty} {item.sell_unit} ×{' '}
                                        {fmt(item.selling_price)}
                                    </div>
                                </div>
                                <div className="flex-shrink-0 text-sm font-bold text-slate-800">
                                    {fmt(item.selling_price * item.qty)}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="space-y-1.5 border-t border-dashed border-slate-200 pt-3">
                        <div className="flex justify-between text-base font-black text-slate-800">
                            <span>Total</span>
                            <span>{fmt(sale.total_amount)}</span>
                        </div>
                        {sale.pay_mode === 'partial' && (
                            <>
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Paid now</span>
                                    <span className="font-semibold">
                                        {fmt(sale.amount_paid)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm font-bold text-red-600">
                                    <span>Balance owed</span>
                                    <span>{fmt(sale.amount_owed)}</span>
                                </div>
                            </>
                        )}
                        {sale.pay_mode === 'credit' && (
                            <div className="flex justify-between text-sm font-bold text-red-600">
                                <span>Full on credit</span>
                                <span>{fmt(sale.total_amount)}</span>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex-shrink-0 space-y-2 border-t border-slate-100 p-4">
                    {waLink && (
                        <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-2 rounded-sm bg-green-500 py-3.5 text-sm font-black text-white hover:bg-green-600"
                        >
                            📲 Share on WhatsApp
                        </a>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={() => {
                                const blob = new Blob([receiptText], {
                                    type: 'text/plain',
                                });
                                const a = document.createElement('a');
                                a.href = URL.createObjectURL(blob);
                                a.download = `receipt-${sale.id.slice(-6)}.txt`;
                                a.click();
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-sm bg-slate-100 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
                        >
                            ⬇ Download
                        </button>
                        <button
                            onClick={onClose}
                            className="rounded-sm bg-slate-800 py-3 text-sm font-bold text-white hover:bg-slate-900"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function PosPage({ recentSales: initialSales }: Props) {
    const { auth } = usePage<SharedData>().props;
    const bizName = auth.user?.business?.name ?? 'SwiftStock';

    // Local product list from Dexie (offline-first)
    const [products, setProducts] = useState<Product[]>([]);
    const [loadedProducts, setLoadedProducts] = useState(false);
    const [query, setQuery] = useState('');
    const [cart, setCart] = useState<CartItem[]>(() => {
        try {
            const saved = localStorage.getItem('pos_cart');

            return saved ? (JSON.parse(saved) as CartItem[]) : [];
        } catch {
            return [];
        }
    });
    const [payMethod, setPayMethod] = useState<'cash' | 'transfer' | 'pos'>(
        'cash',
    );
    const [payMode, setPayMode] = useState<'full' | 'partial' | 'credit'>(
        'full',
    );
    const [partialAmt, setPartialAmt] = useState('');
    const [note, setNote] = useState('');
    const [selCustomer, setSelCustomer] = useState<Customer | null>(null);
    const [showCart, setShowCart] = useState(false);
    const [receipt, setReceipt] = useState<Sale | null>(null);
    const [checking, setChecking] = useState(false);

    // const { post } = useForm();

    // Load products from Dexie on mount and whenever the app comes back online.
    //
    // Rules:
    //  • Only load products that exist on the server (_synced: true) — these are
    //    the authoritative reference for what the business actually stocks.
    //  • Deduplicate by id so phantom duplicates accumulated from old sync bugs
    //    never surface on the POS.
    //  • Products with _synced: false (queued offline) are intentionally excluded:
    //    they haven't been confirmed by the server yet, so we cannot track
    //    inventory deductions or generate accurate reports against them.
    const loadProducts = useCallback(async () => {
        const rows = await db.products
            .filter((p) => p._synced === true && !p.deleted_at)
            .toArray();

        // Deduplicate by id (guards against legacy duplicate rows in Dexie).
        const seen = new Set<string>();
        const unique = rows.filter((p) => {
            if (seen.has(p.id)) {
                return false

            }

            seen.add(p.id);

            return true;
        });

        setProducts(unique as unknown as Product[]);
        setLoadedProducts(true);
    }, []);

    useEffect(() => {
        void loadProducts();

        // Refresh product list whenever connection is restored (sync may have run).
        const handleOnline = () => void loadProducts();
        window.addEventListener('online', handleOnline);

        return () => window.removeEventListener('online', handleOnline);
    }, [loadProducts]);

    // Persist cart to localStorage so it survives page refreshes.
    // Cleared on successful checkout.
    useEffect(() => {
        try {
            localStorage.setItem('pos_cart', JSON.stringify(cart));
        } catch {
            // Storage quota exceeded — silently continue.
        }
    }, [cart]);

    const cartTotal = cart.reduce((a, c) => a + c.sellingPrice * c.qty, 0);
    const cartCount = cart.reduce((a, c) => a + c.qty, 0);
    const filtered = products.filter(
        (i) => !query || i.name.toLowerCase().includes(query.toLowerCase()),
    );

    function addToCart(item: Product) {
        if (item.quantity <= 0) {
            toast.error('This item is out of stock');

            return;
        }

        setCart((prev) => {
            const exists = prev.find((c) => c.itemId === item.id);

            // Already in cart → remove it (toggle off)
            if (exists) {
                return prev.filter((c) => c.itemId !== item.id);
            }

            // Not in cart → add with qty 1 in the main unit
            return [
                ...prev,
                {
                    itemId: item.id,
                    name: item.name,
                    qty: 1,
                    sellUnit: item.unit,
                    stockUnit: item.unit,
                    deductsQty: 1, // main unit: deducts 1 stock unit per qty
                    sellingPrice: item.selling_price,
                    costPrice: item.cost_price,
                    emoji: item.emoji,
                    subUnit: item.sub_unit,
                },
            ];
        });
    }

    async function checkout() {
        if (!cart.length) {
            toast.warning('Your shopping cart is empty');
            {
                return;
            }
        }

        if (payMode === 'credit' && !selCustomer) {
            toast.warning('Select a customer for credit sale');

            return;
        }

        setChecking(true);

        try {
            const saleId = uid();
            const amountPaid =
                payMode === 'full'
                    ? cartTotal
                    : payMode === 'partial'
                      ? Number(partialAmt)
                      : 0;
            const payload = {
                id: saleId,
                customer_id: selCustomer?.id ?? null,
                pay_mode: payMode,
                payment_method:
                    payMode === 'credit'
                        ? 'credit'
                        : payMode === 'partial'
                          ? `partial+${payMethod}`
                          : payMethod,
                amount_paid: amountPaid,
                note,
                transacted_at: new Date().toISOString(),
                items: cart.map((c) => ({
                    product_id: c.itemId,
                    name: c.name,
                    qty: c.qty,
                    sell_unit: c.sellUnit,
                    stock_unit: c.stockUnit,
                    deducts_qty: c.deductsQty,
                    selling_price: c.sellingPrice,
                    cost_price: c.costPrice,
                    sub_unit: c.subUnit
                })),
            };

            router.visit(store().url, {
                data: payload,
                method: 'post',
                onError: (error) => {
                    console.error(error)
                }
            })

            // Build receipt from local state — no server round-trip needed
            const sale: Sale = {
                id: saleId,
                business_id: '',
                user_id: auth.user?.id,
                customer_id: selCustomer?.id ?? null,
                customer_name: selCustomer?.name ?? null,
                customer: selCustomer,
                total_amount: cartTotal,
                amount_paid: amountPaid,
                amount_owed: cartTotal - amountPaid,
                payment_method: String(payload.payment_method),
                pay_mode: payMode,
                settled: amountPaid >= cartTotal,
                note,
                transacted_at: new Date().toISOString(),
                items: payload.items.map((i) => ({
                    ...i,
                    product_name: i.name,
                })),
            };

            // Optimistic local write + enqueue for background sync
            // await db.sales.put({ ...sale, _synced: false });

            // await enqueue('sale', payload as Record<string, unknown>, saleId);

            setReceipt(sale);
            setCart([]);
            localStorage.removeItem('pos_cart');
            setNote('');
            setPayMode('full');
            setPartialAmt('');
            setSelCustomer(null);
            setShowCart(false);
            // toast.success(`Sale of ${fmt(cartTotal)} recorded!`);
        } catch {
            toast.error('Could not record sale — try again');
        } finally {
            setChecking(false);
        }
    }

    const CartPanel = () => (
        <div className="flex h-full flex-col border-l border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="text-sm font-black text-slate-800">
                    Cart ({cartCount} item{cartCount !== 1 ? 's' : ''})
                </div>
                <button
                    onClick={() => setShowCart(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-sm text-lg font-bold text-slate-400 hover:bg-slate-100 md:hidden"
                >
                    ✕
                </button>
            </div>
            {/* Single scrollable region: items + checkout controls.
                pb-24 ensures the Charge button clears the mobile bottom nav bar. */}
            <div className="flex-1 overflow-y-auto p-4 pb-4 md:flex md:flex-col md:pb-0">
                <div className="space-y-2">
                {cart.length === 0 ? (
                    <div className="flex h-32 flex-col items-center justify-center gap-2 text-slate-400">
                        <ShoppingBasket className="size-12" />
                        <span className="text-sm">Tap a product to add</span>
                    </div>
                ) : (
                    cart.map((c) => (
                        <div
                            key={c.itemId}
                            className="rounded-sm border border-slate-100 bg-slate-50 p-3"
                        >
                            <div className="mb-2 flex items-start justify-between">
                                <div className="mr-2 min-w-0 flex-1">
                                    <div className="truncate text-sm font-bold text-slate-800">
                                        {c.name}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        {c.sellUnit} · {fmt(c.sellingPrice)} each
                                    </div>
                                </div>
                                <button
                                    onClick={() =>
                                        setCart((p) =>
                                            p.filter(
                                                (x) => x.itemId !== c.itemId,
                                            ),
                                        )
                                    }
                                    className="flex-shrink-0 text-sm text-red-400"
                                >
                                    <X className="size-4" />
                                </button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() =>
                                            setCart((p) =>
                                                p.map((x) =>
                                                    x.itemId === c.itemId
                                                        ? {
                                                              ...x,
                                                              qty: Math.max(
                                                                  1,
                                                                  x.qty - 1,
                                                              ),
                                                          }
                                                        : x,
                                                ),
                                            )
                                        }
                                        className="flex h-7 w-7 items-center justify-center rounded-sm bg-slate-200 font-bold text-slate-700"
                                    >
                                        −
                                    </button>
                                    <span className="w-7 text-center text-[#666666] text-sm font-bold">
                                        {c.qty}
                                    </span>
                                    <button
                                        onClick={() =>
                                            setCart((p) =>
                                                p.map((x) =>
                                                    x.itemId === c.itemId
                                                        ? {
                                                              ...x,
                                                              qty: x.qty + 1,
                                                          }
                                                        : x,
                                                ),
                                            )
                                        }
                                        className="flex h-7 w-7 items-center justify-center rounded-sm bg-slate-200 font-bold text-slate-700"
                                    >
                                        +
                                    </button>

                                </div>
                                <div className="text-sm font-black text-emerald-600">
                                    {fmt(c.sellingPrice * c.qty)}
                                </div>
                            </div>
                            {/* Unit selector — only shown when the product has a sub-unit */}
                            {c.subUnit && c.subUnit.length > 0 && (
                                <div className="mt-2 flex flex-col gap-1">
                                    <label className="text-xs text-slate-500">
                                        Sell unit
                                    </label>
                                    <select
                                        value={c.sellUnit}
                                        onChange={(e) => {
                                            const chosen = e.target.value;
                                            setCart((prev) =>
                                                prev.map((x) => {
                                                    if (x.itemId !== c.itemId) {
                                                        return x;
                                                    }

                                                    // Main unit selected
                                                    if (chosen === x.stockUnit) {
                                                        return {
                                                            ...x,
                                                            sellUnit: x.stockUnit,
                                                            sellingPrice: products.find((p) => p.id === x.itemId)?.selling_price ?? x.sellingPrice,
                                                            deductsQty: 1,
                                                        };
                                                    }

                                                    // Sub-unit selected
                                                    const sub = x.subUnit?.find((s) => s.name === chosen);

                                                    if (!sub) {
                                                        return x;
                                                    }

                                                    return {
                                                        ...x,
                                                        sellUnit: sub.name,
                                                        sellingPrice: sub.selling_price,
                                                        // deductsQty = 1/ratio so that:
                                                        // stock deducted = qty × (1/ratio)
                                                        deductsQty: sub.ratio > 0 ? 1 / sub.ratio : 1,
                                                    };
                                                }),
                                            );
                                        }}
                                        className="w-full rounded-sm border border-slate-200 bg-transparent px-3 py-2 text-[#666666] text-sm outline-none focus:ring-1 focus:ring-[#FFE01B]"
                                    >
                                        {/* Main unit option */}
                                        <option value={c.stockUnit}>
                                            {c.stockUnit} — {fmt(products.find((p) => p.id === c.itemId)?.selling_price ?? c.sellingPrice)}
                                        </option>
                                        {/* Sub-unit options */}
                                        {c.subUnit.map((unit) => (
                                            <option key={unit.name} value={unit.name}>
                                                {unit.name} — {fmt(unit.selling_price)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    ))
                )}
                </div>
                {cart.length > 0 && (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <div className="grid grid-cols-3 gap-1.5">
                        {PAY_MODES.map(([k, l]) => (
                            <button
                                style={{
                                    color: '#0C0C0C',
                                    fontWeight: 600,
                                }}
                                key={k}
                                onClick={() => setPayMode(k)}
                                className={`rounded-sm py-2 text-xs font-bold transition-all ${payMode === k ? 'bg-[#FFE01B] text-white' : 'border-slate-200 bg-slate-100 text-slate-600'}`}
                            >
                                {l}
                            </button>
                        ))}
                    </div>
                    {payMode !== 'credit' && (
                        <div className="flex gap-1.5">
                            {PAYMENT_METHODS.map(([k, l]) => (
                                <button
                                    key={k}
                                    onClick={() => setPayMethod(k)}
                                    className={`flex-1 rounded-sm border py-2 text-xs font-bold transition-all ${payMethod === k ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-slate-100 text-slate-600'}`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>
                    )}
                    {payMode === 'partial' && (
                        <input
                            type="number"
                            value={partialAmt}
                            onChange={(e) => setPartialAmt(e.target.value)}
                            placeholder={`Amount paid (max ${fmt(cartTotal)})`}
                            className="w-full rounded-sm bg-slate-100 px-3 py-2 text-[#666666] text-sm outline-none focus:ring-1 focus:ring-[#FFE01B]"
                        />
                    )}
                    <input
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Note (optional)"
                        className="w-full rounded-sm bg-gray-100 px-3 py-2 text-[#666666] text-sm outline-none focus:ring-1 focus:ring-[#FFE01B]"
                    />
                    <div className="flex justify-between pt-1 text-base font-black text-slate-800">
                        <span>Total</span>
                        <span className="text-emerald-600">
                            {fmt(cartTotal)}
                        </span>
                    </div>
                    <button
                        onClick={checkout}
                        disabled={checking}
                        className="w-full rounded-sm bg-emerald-500 py-4 text-sm font-black text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
                    >
                        {checking ? 'Processing…' : `Charge ${fmt(cartTotal)}`}
                    </button>
                </div>
                )}
            </div>
        </div>
    );

    return (
        <>
            <Head title="POS" />
            <div className="flex h-full overflow-hidden">
                {/* Product grid */}
                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex-shrink-0 border-b border-slate-100 bg-white px-4 py-4 md:px-6">
                        <div className="mb-3 hidden md:block">
                            <h2 className="text-xl font-black text-slate-800">
                                Point of Sale
                            </h2>
                        </div>
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400">
                                    <Search className="size-4" />
                                </span>
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search products…"
                                    className="w-full rounded-sm bg-slate-100 py-2.5 pr-4 pl-9 text-sm outline-none focus:ring-2 focus:ring-emerald-300"
                                />
                            </div>
                            <button
                                onClick={() => setShowCart(true)}
                                className="relative flex items-center gap-2 rounded-sm bg-emerald-500 px-4 py-2.5 font-bold text-white md:hidden"
                            >
                                <ShoppingBag />{' '}
                                {cartCount > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-black text-white">
                                        {cartCount}
                                    </span>
                                )}
                                Cart
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                        {!loadedProducts ? (
                            <div className="py-20 text-center text-slate-400">
                                Loading products…
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="py-20 text-center text-slate-400">
                                No products found
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4">
                                {filtered.map((item) => {
                                    const inCart = cart.find(
                                        (c) => c.itemId === item.id,
                                    );
                                    const outOfStock = item.quantity <= 0;

                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => addToCart(item)}
                                            disabled={outOfStock}
                                            className={`relative rounded-sm border bg-white p-4 text-left transition-all hover:border-emerald-400 active:scale-95 ${outOfStock ? 'cursor-not-allowed opacity-50' : ''} ${inCart ? 'border-emerald-400 ring-2 ring-emerald-100' : 'border-slate-200'}`}
                                        >
                                            {inCart && (
                                                <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white">
                                                    {inCart.qty}
                                                </span>
                                            )}

                                            <div className="truncate text-sm leading-tight font-bold text-slate-800">
                                                {item.name}
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-400">
                                                {item.quantity} {item.unit}s
                                                left
                                            </div>
                                            <div className="mt-2 text-sm font-black text-emerald-600">
                                                {fmt(item.selling_price)}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Desktop cart sidebar */}
                <div className="hidden flex-shrink-0 flex-col md:flex md:w-72 lg:w-80">
                    <CartPanel />
                </div>

                {/* Mobile cart sheet */}
                {showCart && (
                    <div className="fixed inset-0 z-40 flex items-end bg-black/40 md:hidden">
                        <div className="flex h-[92vh] w-full flex-col overflow-hidden rounded-t-xl bg-white">
                            <CartPanel />
                        </div>
                    </div>
                )}
            </div>

            {receipt && (
                <ReceiptOverlay
                    sale={receipt}
                    bizName={bizName}
                    onClose={() => setReceipt(null)}
                />
            )}
            {toast && (
                <div className="fixed bottom-24 left-1/2 z-[999] -translate-x-1/2 rounded-sm bg-slate-800 px-5 py-3 text-sm font-bold text-white shadow-lg md:bottom-6">
                    {toast}
                </div>
            )}
        </>
    );
}
