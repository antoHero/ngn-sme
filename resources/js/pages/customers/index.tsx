import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Lock, Plus, Search, User } from 'lucide-react';
import { toast } from 'sonner';
import { fmt, timeAgo } from '@/lib/utils';
import type { Customer, SharedData } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';

interface Props {
    customers: Customer[];
}

export default function CustomersPage({ customers }: Props) {
    const { subscription } = usePage<SharedData>().props;
    // const [customers, setCustomers] = useState<Customer[]>(initial);
    const [active, setActive] = useState<Customer | null>(null);
    const [query, setQuery] = useState('');
    const [showAdd, setShowAdd] = useState(false);
    const addForm = useForm({ name: '', phone: '', address: '' });
    const paymentForm = useForm({ amount: '' });

    const filtered = customers.filter(
        (c) => !query || c.name.toLowerCase().includes(query.toLowerCase()),
    );

    if (!subscription?.features.customer_records) {
        return (
            <>
                <Head title="Customers" />
                <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
                    <span className="size-8 text-input"><Lock /></span>
                    <div className="text-lg font-black text-slate-800">
                        Customer Records require Growth Plan
                    </div>
                    <a
                        href="/plans"
                        className="rounded-sm bg-brand px-6 py-3 text-sm text-input font-bold hover:bg-brand hover:border-t-[1.5px] hover:border-[#CCB315] hover:border-r-[1.5px] hover:border-l-[1.5px] hover:border-b-[4px]"
                    >
                        Upgrade Now →
                    </a>
                </div>
            </>
        );
    }

    function addCustomer() {
        console.log('the form data', addForm.data);

        // if (!addForm.data.name.trim()) {
        //     addForm.setError('name', "Please provide name of the customer");

        //     return;
        // }

        addForm.post('/customers', {
            preserveScroll: true,
            only: ['customers'],
            onSuccess: () => {
                setShowAdd(false);
                addForm.reset();
                toast.success('Success', {
                    description: 'Customer successfully added',
                });
            },
        });
    }

    function recordPayment(customer: Customer) {
        if (Number(paymentForm.data.amount) <= 0) {
            return;
        }

        paymentForm.transform((data) => ({ amount: Number(data.amount) }));

        paymentForm.post(`/customers/${customer.id}/payment`, {
            preserveScroll: true,
            only: ['customers'],
            onSuccess: () => {
                setActive(null);
                paymentForm.reset();
            },
        });
    }

    return (
        <>
            <Head title="Customers" />
            <div className="flex h-full flex-col">
                <div className="flex-shrink-0 border-b border-slate-100 bg-white px-4 py-4 md:px-8">
                    <div className="mb-4 hidden items-center justify-between md:flex">
                        <h2 className="text-xl font-black text-slate-800">
                            Customers
                        </h2>
                        <button
                            onClick={() => setShowAdd(true)}
                            className="flex cursor-pointer items-center rounded-sm bg-brand px-4 py-2.5 text-sm font-bold text-input hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:bg-brand"
                        >
                            <Plus className="size-4" /> Add Customer
                        </button>
                    </div>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400">
                                <Search />
                            </span>
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search customers…"
                                className="w-full rounded-sm bg-slate-100 py-2.5 pr-4 pl-9 text-sm text-input outline-none focus:ring-2 focus:ring-emerald-300"
                            />
                        </div>
                        <button
                            onClick={() => setShowAdd(true)}
                            className="rounded-sm bg-brand px-3 py-2.5 text-sm font-bold text-input md:hidden"
                        >
                            <Plus className="size-4" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-4 md:px-8">
                    {filtered.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                            <span className="size-8 text-input">
                                <User />
                            </span>
                            <div className="text-lg font-black text-slate-700">
                                No customers yet
                            </div>
                            <button
                                onClick={() => setShowAdd(true)}
                                className="flex cursor-pointer items-center rounded-sm bg-brand px-6 py-3 text-sm font-bold text-input hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:bg-brand"
                            >
                                <Plus className="size-4" /> Add Customer
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-0">
                            {filtered.map((c, idx) => (
                                <button
                                    key={c.id}
                                    onClick={() => setActive(c)}
                                    className={`flex w-full cursor-pointer items-center gap-4 border-x border-b border-slate-200 bg-white px-5 py-4 text-left transition-colors hover:bg-slate-50 ${idx === 0 ? 'rounded-t-sm border-t' : ''} ${idx === filtered.length - 1 ? 'rounded-b-sm' : ''}`}
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="text-sm font-bold text-slate-800">
                                            {c.name}
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {c.phone} · Last seen{' '}
                                            {c.last_seen
                                                ? timeAgo(c.last_seen)
                                                : 'never'}
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 text-right">
                                        <div className="text-sm font-black text-slate-800">
                                            {fmt(c.total_purchases)}
                                        </div>
                                        {c.debt_amount > 0 && (
                                            <div className="text-xs font-bold text-red-500">
                                                {fmt(c.debt_amount)} owed
                                            </div>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Customer detail sheet */}
            {active && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center md:p-4"
                    onClick={(e) =>
                        e.target === e.currentTarget && setActive(null)
                    }
                >
                    <div className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-xl bg-white md:max-w-md md:rounded-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-xl">
                                    {active.avatar}
                                </div>
                                <div>
                                    <div className="text-sm font-black text-slate-800">
                                        {active.name}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        {active.phone}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setActive(null)}
                                className="flex h-8 w-8 items-center justify-center rounded-sm font-bold text-slate-400 hover:bg-slate-100"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="flex-1 space-y-4 overflow-y-auto p-5">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-sm bg-slate-50 p-4">
                                    <div className="text-xs font-bold tracking-wide text-slate-400 uppercase">
                                        Total Purchases
                                    </div>
                                    <div className="mt-1 text-xl font-black text-slate-800">
                                        {fmt(active.total_purchases)}
                                    </div>
                                </div>
                                <div className="rounded-sm bg-red-50 p-4">
                                    <div className="text-xs font-bold tracking-wide text-slate-400 uppercase">
                                        Debt Owed
                                    </div>
                                    <div className="mt-1 text-xl font-black text-red-600">
                                        {fmt(active.debt_amount)}
                                    </div>
                                </div>
                            </div>
                            {active.debt_amount > 0 && (
                                <div className="space-y-3 rounded-sm bg-slate-50 p-4">
                                    <div className="text-sm font-black text-slate-800">
                                        Record Payment
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            value={paymentForm.data.amount}
                                            onChange={(e) =>
                                                paymentForm.setData(
                                                    'amount',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Amount"
                                            className="flex-1 rounded-sm border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-300"
                                        />
                                        <button
                                            onClick={() =>
                                                paymentForm.setData(
                                                    'amount',
                                                    String(active.debt_amount),
                                                )
                                            }
                                            className="rounded-sm bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
                                        >
                                            Full
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => recordPayment(active)}
                                        disabled={paymentForm.processing}
                                        className="w-full rounded-sm bg-red-500 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50"
                                    >
                                        {paymentForm.processing ? (
                                            <div className="flex items-center">
                                                <Spinner />
                                                <span>Recording...</span>
                                            </div>
                                        ) : (
                                            'Record Payment'
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Add customer modal */}
            {showAdd && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center md:p-4"
                    onClick={(e) =>
                        e.target === e.currentTarget && setShowAdd(false)
                    }
                >
                    <div className="w-full overflow-hidden rounded-t-xl bg-white md:max-w-sm md:rounded-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div className="text-sm font-black text-slate-800">
                                New Customer
                            </div>
                            <button
                                onClick={() => setShowAdd(false)}
                                className="font-bold text-slate-400"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="space-y-4 p-5">
                            <Label className="text-[14px] font-normal text-[#666666]">
                                Name *
                            </Label>
                            <Input
                                type="text"
                                value={addForm.data.name}
                                onChange={(e) =>
                                    addForm.setData('name', e.target.value)
                                }
                                autoComplete="name"
                                className="text-[#666666]"
                            />

                            <InputError message={addForm.errors.name} />

                            <Label className="text-[14px] font-normal text-[#666666]">
                                Phone *
                            </Label>
                            <Input
                                type="text"
                                value={addForm.data.phone}
                                onChange={(e) =>
                                    addForm.setData('phone', e.target.value)
                                }
                                autoComplete="phone"
                                className="text-[#666666]"
                            />

                            <InputError message={addForm.errors.phone} />
                            <Label className="text-[14px] font-normal text-[#666666]">
                                Address
                            </Label>
                            <Input
                                type="text"
                                value={addForm.data.address}
                                onChange={(e) =>
                                    addForm.setData('address', e.target.value)
                                }
                                autoComplete="address"
                                className="text-[#666666]"
                            />

                            <InputError message={addForm.errors.address} />

                            <Button
                                onClick={addCustomer}
                                disabled={addForm.processing}
                                style={{
                                    background: '#FFE01B',
                                    padding: '10px 24px',
                                    color: '#0C0C0C',
                                    fontWeight: 600,
                                }}
                                className="mt-4 h-[47px] w-full cursor-pointer hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px] hover:border-[#CCB315] hover:opacity-90"
                            >
                                {addForm.processing ? (
                                    <div className="flex items-center">
                                        <Spinner />
                                        <span>Adding...</span>
                                    </div>
                                ) : (
                                    'Add Customer'
                                )}
                            </Button>
                            <Button
                                onClick={() => setShowAdd(false)}
                                style={{
                                    padding: '10px 24px',
                                    color: '#0C0C0C',
                                    fontWeight: 600,
                                }}
                                className="h-[47px] w-full cursor-pointer py-2 text-sm font-semibold text-slate-400 hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-b-[4px] hover:border-l-[1.5px]"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
