import { Head } from '@inertiajs/react';
export default function ActivityPage() {
    return (
        <>
            <Head title="Activity" />
            <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3">
                <span className="text-5xl">🚧</span>
                <div className="text-lg font-black text-slate-700">Activity</div>
                <div className="text-sm">Coming soon</div>
            </div>
        </>
    );
}
