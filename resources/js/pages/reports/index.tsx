import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowBigDown, BarChart } from 'lucide-react';
import { fmt, fmtShort } from '@/lib/utils';
import type { SharedData } from '@/types';
import { Button } from '@/components/ui/button';

interface DailyRow {
    date: string;
    revenue: number;
    profit: number;
}
interface TopProduct {
    name: string;
    revenue: number;
    qty: number;
}

interface Props {
    report: {
        from: string;
        to: string;
        revenue: number;
        cogs: number;
        gross_profit: number;
        margin_pct: number;
        transaction_count: number;
        daily: DailyRow[];
        top_products: TopProduct[];
    };
    from: string;
    to: string;
}

export default function ReportsPage({ report, from, to }: Props) {
    const { subscription } = usePage<SharedData>().props;

    if (!subscription?.features.pnl_reports) {
        return (
            <>
                <Head title="Reports" />
                <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
                    <span className="text-5xl">
                        <BarChart className="size-8 text-black" />
                    </span>
                    <div className="text-lg font-black text-slate-800">
                        P&L Reports require Growth Plan
                    </div>
                    <a
                        href="/plans"
                        className="rounded-sm bg-brand px-6 py-3 text-sm font-black text-input hover:bg-brand hover:border-[#CCB315] hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-l-[1.5px] hover:border-b-[4px]"
                    >
                        Upgrade Now →
                    </a>
                </div>
            </>
        );
    }

    function navigate(newFrom: string, newTo: string) {
        router.get(
            '/reports',
            { from: newFrom, to: newTo },
            { preserveScroll: true },
        );
    }

    function exportCSV() {
        const rows = [
            ['Date', 'Revenue', 'Profit'],
            ...report.daily.map((d) => [d.date, d.revenue, d.profit]),
        ];
        const csv = rows.map((r) => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `swiftstock-report-${from}-${to}.csv`;
        a.click();
    }

    const kpis = [
        {
            label: 'Revenue',
            val: fmtShort(report.revenue),
            colour: 'text-slate-800',
        },
        {
            label: 'Cost of Goods',
            val: fmtShort(report.cogs),
            colour: 'text-slate-600',
        },
        {
            label: 'Gross Profit',
            val: fmtShort(report.gross_profit),
            colour: 'text-emerald-600',
        },
        {
            label: 'Margin',
            val: `${report.margin_pct}%`,
            colour: 'text-slate-800',
        },
        {
            label: 'Transactions',
            val: report.transaction_count,
            colour: 'text-slate-800',
        },
    ];

    return (
        <>
            <Head title="Reports" />
            <div className="h-full overflow-y-auto px-4 py-6 md:px-8">
                {/* Header */}
                <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <h2 className="text-xl font-black text-slate-800">
                        P&L Report
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="date"
                            value={from}
                            onChange={(e) => navigate(e.target.value, to)}
                            className="rounded-sm w-full md:w-auto border border-border bg-slate-100 px-3 py-2 text-sm text-input outline-none focus:ring-2 focus:ring-emerald-300"
                        />
                        <span className="text-sm text-slate-400">to</span>
                        <input
                            type="date"
                            value={to}
                            onChange={(e) => navigate(from, e.target.value)}
                            className="rounded-sm w-full md:w-auto border border-border bg-slate-100 px-3 py-2 text-sm text-input outline-none focus:ring-2 focus:ring-emerald-300"
                        />
                        <Button
                            onClick={exportCSV}
                            className="cursor-pointer rounded-sm bg-brand px-4 py-2 text-sm font-bold text-input hover:bg-brand hover:border-[#CCB315] hover:border-t-[1.5px] hover:border-r-[1.5px] hover:border-l-[1.5px] hover:border-b-[4px]"
                        >
                            <ArrowBigDown /> Export CSV
                        </Button>
                    </div>
                </div>

                {/* Quick date ranges */}
                <div className="mb-6 flex flex-wrap gap-2">
                    {[
                        {
                            label: 'Today',
                            from: new Date().toISOString().slice(0, 10),
                            to: new Date().toISOString().slice(0, 10),
                        },
                        {
                            label: 'This Week',
                            from: (() => {
                                const d = new Date();
                                d.setDate(d.getDate() - 6);

                                return d.toISOString().slice(0, 10);
                            })(),
                            to: new Date().toISOString().slice(0, 10),
                        },
                        {
                            label: 'This Month',
                            from: new Date(
                                new Date().getFullYear(),
                                new Date().getMonth(),
                                1,
                            )
                                .toISOString()
                                .slice(0, 10),
                            to: new Date().toISOString().slice(0, 10),
                        },
                    ].map((r) => (
                        <button
                            key={r.label}
                            onClick={() => navigate(r.from, r.to)}
                            className="rounded-sm bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                        >
                            {r.label}
                        </button>
                    ))}
                </div>

                {/* KPI cards */}
                <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
                    {kpis.map((k) => (
                        <div
                            key={k.label}
                            className="rounded-sm border border-slate-200 bg-white p-4"
                        >
                            <div className="mb-1 text-xs font-bold tracking-wide text-slate-400 uppercase">
                                {k.label}
                            </div>
                            <div className={`text-xl font-black ${k.colour}`}>
                                {k.val}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Daily breakdown */}
                    <div className="overflow-hidden rounded-sm border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 px-5 py-4">
                            <div className="text-sm font-black text-slate-800">
                                Daily Breakdown
                            </div>
                        </div>
                        {report.daily.length === 0 ? (
                            <div className="px-5 py-8 text-center text-sm text-slate-400">
                                No sales in this period
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-50 text-xs font-black text-slate-400 uppercase">
                                            <th className="px-5 py-3 text-left">
                                                Date
                                            </th>
                                            <th className="px-5 py-3 text-right">
                                                Revenue
                                            </th>
                                            <th className="px-5 py-3 text-right">
                                                Profit
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.daily.map((d) => (
                                            <tr
                                                key={d.date}
                                                className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-3 text-sm text-slate-600">
                                                    {d.date}
                                                </td>
                                                <td className="px-5 py-3 text-right text-sm font-semibold text-slate-800">
                                                    {fmtShort(d.revenue)}
                                                </td>
                                                <td
                                                    className={`px-5 py-3 text-right text-sm font-bold ${d.profit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}
                                                >
                                                    {fmtShort(d.profit)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Top products */}
                    <div className="overflow-hidden rounded-sm border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 px-5 py-4">
                            <div className="text-sm font-black text-slate-800">
                                Top Products
                            </div>
                        </div>
                        {report.top_products.length === 0 ? (
                            <div className="px-5 py-8 text-center text-sm text-slate-400">
                                No data yet
                            </div>
                        ) : (
                            report.top_products.map((p, i) => (
                                <div
                                    key={p.name}
                                    className="flex items-center gap-4 border-b border-slate-50 px-5 py-3.5 last:border-0"
                                >
                                    <div className="flex h-6 w-6 items-center justify-center rounded-sm bg-slate-100 text-xs font-black text-slate-500">
                                        #{i + 1}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm font-semibold text-slate-800">
                                            {p.name}
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {p.qty} sold
                                        </div>
                                    </div>
                                    <div className="text-sm font-black text-emerald-600">
                                        {fmtShort(p.revenue)}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
