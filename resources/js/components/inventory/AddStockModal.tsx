'use client';

import { useForm } from "@inertiajs/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { emojiFor, fmt, uid } from "@/lib/utils";
import { db } from "@/lib/db";
import { enqueue } from "@/lib/sync";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import InputError from "../input-error";

const UNITS = [
    'piece',
    'carton',
    'bag',
    'bottle',
    'pack',
    'dozen',
    'kg',
    'litre',
    'crate',
    'roll',
    'set',
    'box',
];

export default function AddStockModal({
    editing,
    onClose,
    onSaved,
    isMultiUser,
}: {
    editing?: Product | null;
    onClose: () => void;
    /** Called after a successful save (both online and offline paths). */
    onSaved: () => void;
    /** When true and online, an extra confirmation step is shown before submitting. */
    isMultiUser: boolean;
}) {
    const [step, setStep] = useState<'form' | 'confirm'>('form');

    const { data, setData, errors, processing, transform, patch, post } =
        useForm({
            name: editing?.name ?? '',
            unit: editing?.unit ?? 'carton',
            cost_price: String(editing?.cost_price ?? ''),
            selling_price: String(editing?.selling_price ?? ''),
            quantity: String(editing?.quantity ?? ''),
            low_stock_threshold: String(editing?.low_stock_threshold ?? 5),
            emoji: editing?.emoji ?? '',
            sub_unit_name: editing?.sub_unit?.[0]?.name ?? '',
            sub_unit_ratio: String(editing?.sub_unit?.[0]?.ratio ?? ''),
            sub_unit_price: String(editing?.sub_unit?.[0]?.selling_price ?? ''),
        });

    const set = (k: string, v: string) => setData(k as keyof typeof data, v);

    /**
     * First gate: called when the primary button is pressed.
     * - Online + multi-user → advance to the confirmation step.
     * - Everything else → commit immediately.
     */
    function requestSave() {
        if (!data.name.trim()) {
            return;
        }

        if (navigator.onLine && isMultiUser) {
            setStep('confirm');

            return;
        }

        void commit();
    }

    /**
     * Second gate: the actual save.
     *
     * Online  → Inertia post/patch ONLY.  No Dexie write.  The controller saves
     *            the record; Inertia follows the redirect and refreshes page props;
     *            useEffect in InventoryPage sets state from the server list.
     *
     * Offline → Dexie write + enqueue ONLY.  No Inertia call.  InventoryPage reads
     *            unsynced Dexie records and merges them into the display list.  The
     *            sync worker flushes them when connection returns.
     */
    async function commit() {
        const emoji = data.emoji || emojiFor(data.name);
        const subUnit = data.sub_unit_name
            ? {
                  name: data.sub_unit_name,
                  ratio: Number(data.sub_unit_ratio),
                  selling_price: Number(data.sub_unit_price),
              }
            : null;

        if (editing) {
            // Edits always go to the server (offline edit queuing is out of scope for now).
            transform((d) => ({
                name: d.name,
                unit: d.unit,
                cost_price: Number(d.cost_price),
                selling_price: Number(d.selling_price),
                quantity: Number(d.quantity),
                low_stock_threshold: Number(d.low_stock_threshold),
                emoji,
                sub_unit: subUnit,
            }));
            patch(`/products/${editing.id}`, {
                preserveScroll: true,
                only: ['products'],
                onSuccess: () => onSaved(),
            });

            return;
        }

        if (navigator.onLine) {
            // ── Online path ───────────────────────────────────────────────────
            // Server is the single writer.  Client UUID prevents collision with
            // any offline item that was queued with the same id.
            const newId = uid();

            transform((d) => ({
                id: newId,
                name: d.name,
                unit: d.unit,
                cost_price: Number(d.cost_price),
                selling_price: Number(d.selling_price),
                quantity: Number(d.quantity),
                low_stock_threshold: Number(d.low_stock_threshold),
                emoji,
                sub_unit: subUnit,
            }));

            post('/products', {
                preserveScroll: true,
                only: ['products'],
                onSuccess: () => onSaved(),
            });
        } else {
            // ── Offline path ──────────────────────────────────────────────────
            // Write to Dexie with _synced: false.  enqueue() will attempt a sync
            // immediately if the browser reports going online, and the window
            // 'online' event listener in sync.ts handles deferred flushes.
            const newId = uid();
            const now = new Date().toISOString();

            await db.products.put({
                id: newId,
                business_id: '',
                name: data.name,
                unit: data.unit,
                cost_price: Number(data.cost_price),
                selling_price: Number(data.selling_price),
                quantity: Number(data.quantity),
                low_stock_threshold: Number(data.low_stock_threshold),
                emoji,
                sub_unit: subUnit,
                updated_at: now,
                _synced: false,
            });

            await enqueue(
                'product_upsert',
                {
                    id: newId,
                    name: data.name,
                    unit: data.unit,
                    cost_price: Number(data.cost_price),
                    selling_price: Number(data.selling_price),
                    quantity: Number(data.quantity),
                    low_stock_threshold: Number(data.low_stock_threshold),
                    emoji,
                    sub_unit: subUnit,
                    updated_at: now,
                },
                newId,
            );

            // Offline actions have no server flash — fire the toast directly.
            toast.info('Saved offline', {
                description: 'Will sync when you reconnect.',
            });
            onSaved();
        }
    }

    // ── Confirmation step ─────────────────────────────────────────────────────
    if (step === 'confirm') {
        const emoji = data.emoji || emojiFor(data.name);
        const subUnit = data.sub_unit_name
            ? {
                  name: data.sub_unit_name,
                  ratio: Number(data.sub_unit_ratio),
                  selling_price: Number(data.sub_unit_price),
              }
            : null;

        return (
            <div
                className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center md:p-4"
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl bg-white md:max-w-lg md:rounded-sm">
                    <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div className="text-sm font-black text-slate-800">
                            Confirm Product
                        </div>
                        <button
                            onClick={onClose}
                            className="flex h-8 w-8 items-center justify-center rounded-sm bg-slate-100 font-bold text-slate-500"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="flex-1 space-y-4 overflow-y-auto p-5">
                        <p className="text-sm text-slate-500">
                            Your team has multiple members. Review the details
                            below to avoid adding duplicate stock entries.
                        </p>

                        <div className="space-y-2 rounded-sm border border-slate-200 p-4 text-sm">
                            {[
                                ['Name', `${emoji} ${data.name}`],
                                ['Unit', data.unit],
                                ['Cost price', fmt(data.cost_price)],
                                ['Selling price', fmt(data.selling_price)],
                                [
                                    editing ? 'Add stock' : 'Opening stock',
                                    `${data.quantity} ${data.unit}s`,
                                ],
                                [
                                    'Low stock alert',
                                    `${data.low_stock_threshold}`,
                                ],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex justify-between"
                                >
                                    <span className="text-slate-500">
                                        {label}
                                    </span>
                                    <span className="font-bold text-slate-800">
                                        {value}
                                    </span>
                                </div>
                            ))}
                            {subUnit && (
                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Sub-unit
                                    </span>
                                    <span className="font-bold text-slate-800">
                                        {subUnit.name} (×{subUnit.ratio}) @{' '}
                                        {fmt(subUnit.selling_price)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-shrink-0 space-y-2 border-t border-slate-100 p-4">
                        <Button
                            onClick={() => void commit()}
                            style={{
                                background: '#FFE01B',
                                padding: '10px 24px',
                                color: '#0C0C0C',
                                fontWeight: 600,
                            }}
                            disabled={processing}
                            className="mt-4 h-[47px] w-full cursor-pointer hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90"
                        >
                            {processing ? 'Saving…' : 'Confirm & Save'}
                        </Button>
                        <Button
                            style={{
                                padding: '10px 24px',
                                color: '#0C0C0C',
                                fontWeight: 600,
                            }}
                            onClick={() => setStep('form')}
                            className="h-[47px] w-full cursor-pointer py-2 text-sm font-semibold text-slate-400 hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px]"
                        >
                            Back
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    // ── Form step ─────────────────────────────────────────────────────────────
    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center md:p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl bg-white md:max-w-lg md:rounded-sm">
                <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div className="text-sm font-black text-slate-800">
                        {editing ? 'Edit Product' : 'Add Product'}
                    </div>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-sm bg-slate-100 font-bold text-slate-500"
                    >
                        ✕
                    </button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                    {[
                        {
                            label: 'Product Name *',
                            key: 'name',
                            type: 'text',
                            placeholder: 'e.g. Indomie Noodles',
                        },
                        {
                            label: 'Cost Price (₦) *',
                            key: 'cost_price',
                            type: 'number',
                            placeholder: '0',
                        },
                        {
                            label: 'Selling Price (₦) *',
                            key: 'selling_price',
                            type: 'number',
                            placeholder: '0',
                        },
                        {
                            label: editing
                                ? 'Add Stock (units)'
                                : 'Opening Stock',
                            key: 'quantity',
                            type: 'number',
                            placeholder: '0',
                        },
                        {
                            label: 'Low Stock Alert At',
                            key: 'low_stock_threshold',
                            type: 'number',
                            placeholder: '5',
                        },
                    ].map(({ label, key, type, placeholder }) => (
                        <div key={key}>
                            <Label className="mb-1.5 block text-[14px] font-normal text-[#666666]">
                                {label}
                            </Label>
                            <Input
                                type={type}
                                value={data[key as keyof typeof data]}
                                onChange={(e) => set(key, e.target.value)}
                                placeholder={placeholder}
                                className="border-slate-200 text-[#666666]"
                            />
                            <InputError
                                message={errors[key as keyof typeof errors]}
                                className="mt-1"
                            />
                        </div>
                    ))}

                    {/* Unit */}
                    <div>
                        <Label className="mb-1.5 block text-[14px] font-normal text-[#666666]">
                            Unit
                        </Label>
                        <select
                            value={data.unit}
                            onChange={(e) => set('unit', e.target.value)}
                            className="h-[56px] w-full rounded-sm border-slate-200 bg-transparent px-3 py-2.5 text-sm font-semibold text-[#666666] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                            {UNITS.map((u) => (
                                <option key={u} value={u}>
                                    {u}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Sub-unit */}
                    <div className="space-y-3 rounded-sm border border-slate-200 p-4">
                        <div className="text-xs text-[14px] font-normal text-[#666666]">
                            Sub-Unit (optional)
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div>
                                <Input
                                    value={data.sub_unit_name}
                                    onChange={(e) =>
                                        set('sub_unit_name', e.target.value)
                                    }
                                    placeholder="e.g. pack"
                                    className="border-slate-200 text-[#666666]"
                                />
                                <InputError
                                    message={
                                        (errors as Record<string, string>)[
                                            'sub_unit.name'
                                        ]
                                    }
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Input
                                    type="number"
                                    value={data.sub_unit_ratio}
                                    onChange={(e) =>
                                        set('sub_unit_ratio', e.target.value)
                                    }
                                    placeholder="Ratio"
                                    className="border-slate-200 text-[#666666]"
                                />
                                <InputError
                                    message={
                                        (errors as Record<string, string>)[
                                            'sub_unit.ratio'
                                        ]
                                    }
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Input
                                    type="number"
                                    value={data.sub_unit_price}
                                    onChange={(e) =>
                                        set('sub_unit_price', e.target.value)
                                    }
                                    placeholder="Price ₦"
                                    className="border-slate-200 text-[#666666]"
                                />
                                <InputError
                                    message={
                                        (errors as Record<string, string>)[
                                            'sub_unit.selling_price'
                                        ]
                                    }
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex-shrink-0 space-y-2 border-t border-slate-100 p-4">
                    <Button
                        onClick={requestSave}
                        style={{
                            background: '#FFE01B',
                            padding: '10px 24px',
                            color: '#0C0C0C',
                            fontWeight: 600,
                        }}
                        disabled={processing}
                        className="mt-4 h-[47px] w-full cursor-pointer hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90"
                    >
                        {processing
                            ? 'Saving…'
                            : editing
                              ? 'Update Product'
                              : navigator.onLine && isMultiUser
                                ? 'Review & Save'
                                : 'Add Product'}
                    </Button>
                    <Button
                        style={{
                            padding: '10px 24px',
                            color: '#0C0C0C',
                            fontWeight: 600,
                        }}
                        onClick={onClose}
                        className="h-[47px] w-full cursor-pointer py-2 text-sm font-semibold text-slate-400 hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px]"
                    >
                        Cancel
                    </Button>
                </div>
            </div>
        </div>
    );
}
