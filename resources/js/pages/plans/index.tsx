import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { Plan } from '@/types';

interface Props {
    subscription: {
        plan: string;
        since?: string;
        status: string;
        payments?: {
            plan: string;
            amount: number;
            payment_date: string;
            status: string;
        }[];
    };
    plans: Record<string, Plan>;
}

export default function PlansPage({ subscription: sub, plans }: Props) {
    const upgradeForm = useForm({ plan: '' });

    const [annual, setAnnual] = useState(false);

    function upgrade(planKey: string) {
        if (planKey === sub.plan) {
            return;
        }

        if (!confirm(`Switch to ${plans[planKey].name} plan?`)) {
            return;
        }

        upgradeForm.transform(() => ({ plan: planKey }));
        upgradeForm.post('/plans/upgrade', { preserveScroll: true });
    }

    return (
        <>
            <Head title="Plans" />
            <div className="h-full overflow-y-auto px-4 py-6 md:px-8">
                <div className="mx-auto max-w-7xl">
                    <h2 className="mb-2 text-xl font-black text-slate-800">
                        Subscription Plans
                    </h2>
                    <p className="mb-8 text-sm text-slate-400">
                        Choose the plan that fits your business
                    </p>

                    <div className="mb-14 text-center">
                        {/* Toggle */}
                        <div className="reveal reveal-d3 bg-surface mt-8 inline-flex items-center gap-3 rounded-[6px] border border-border p-1.5">
                            <button
                                onClick={() => setAnnual(false)}
                                className={`text-input cursor-pointer rounded-[6px] p-2 text-sm transition-all duration-300 ${
                                    !annual
                                        ? 'bg-white font-semibold shadow'
                                        : 'font-black'
                                }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setAnnual(true)}
                                className={`text-input flex cursor-pointer items-center gap-2 rounded-[6px] p-2 text-sm font-semibold transition-all duration-300 ${
                                    annual
                                        ? 'bg-white font-semibold shadow'
                                        : 'font-black'
                                }`}
                            >
                                Yearly
                                <span className="text-input rounded-full bg-brand px-2 py-0.5 text-xs font-bold">
                                    –20%
                                </span>
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(plans).map(([key, plan]) => {
                            const isCurrent = key === sub.plan;

                            return (
                                <div
                                    key={plan.name}
                                    className={`pricing-card flex flex-col rounded-md ${isCurrent ? 'border border-2 border-emerald-500' : 'border border-black hover:border-slate-300'} bg-black p-8 text-white`}
                                >
                                    {plan.highlight && (
                                        <span className="text-[#0C0C0C] mb-4 self-start rounded-full bg-brand px-3 py-1 text-xs font-semibold">
                                            Most popular
                                        </span>
                                    )}
                                    <div className="mb-6">
                                        <h3
                                            className={`mb-1 text-lg font-bold text-white`}
                                        >
                                            {plan.name}
                                        </h3>
                                        <p
                                            className={`text-sm leading-relaxed text-white`}
                                        >
                                            {plan.description}
                                        </p>
                                    </div>

                                    {/* Price */}
                                    <div className="mb-8">
                                        <div className="flex items-end gap-1">
                                            <span
                                                className={`text-5xl font-bold tracking-tight text-white transition-all duration-300`}
                                            >
                                                ₦ {" "}
                                                {annual
                                                    ? plan.annualPrice
                                                    : plan.price}
                                            </span>
                                            {(annual
                                                ? plan.annualPrice
                                                : plan.price) > 0 && (
                                                <span
                                                    className={`mb-2 text-sm text-white`}
                                                >
                                                    /mo
                                                </span>
                                            )}
                                        </div>
                                        {annual && plan.price > 0 && (
                                            <p
                                                className={`mt-1 text-xs text-white`}
                                            >
                                                Billed annually (₦
                                                {plan.annualPrice * 12}/yr)
                                            </p>
                                        )}
                                    </div>

                                    {/* Features */}
                                    <ul className="mb-8 flex flex-1 flex-col gap-3">
                                        {plan.perks.map((feat) => (
                                            <li
                                                key={feat}
                                                className="flex items-center gap-2.5 text-sm"
                                            >
                                                <span
                                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full`}
                                                >
                                                    <svg
                                                        className="h-2.5 w-2.5"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth={3}
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M5 13l4 4L19 7"
                                                        />
                                                    </svg>
                                                </span>
                                                <span className="text-white">
                                                    {feat}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <button
                                        onClick={() => upgrade(key)}
                                        className={`cursor-pointer block rounded-md py-3 text-center text-sm font-semibold transition-all duration-200 ${
                                            plan.highlight
                                                ? 'text-[#0C0C0C] bg-brand'
                                                : 'bg-surface text-ink border border-border hover:bg-brand hover:text-[#0C0C0C]'
                                        }`}
                                    >
                                        {upgradeForm.processing
                                            ? 'Switching…'
                                            : isCurrent
                                              ? 'Current Plan'
                                              : `Switch to ${plan.name}`}
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {/* Payment history */}
                    {sub.payments && sub.payments.length > 0 && (
                        <div className="overflow-hidden rounded-sm border border-slate-200 bg-white">
                            <div className="border-b border-slate-100 px-5 py-4">
                                <div className="text-sm font-black text-slate-800">
                                    Payment History
                                </div>
                            </div>
                            {sub.payments.map((p, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between border-b border-slate-50 px-5 py-3.5 last:border-0"
                                >
                                    <div>
                                        <div className="text-sm font-semibold text-slate-800">
                                            {p.plan} Plan
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {p.payment_date}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-black text-slate-800">
                                            ₦{Number(p.amount).toLocaleString()}
                                        </div>
                                        <span className="rounded-sm bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                                            {p.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
