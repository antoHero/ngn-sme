import { Head, Link } from '@inertiajs/react';

/**
 * resources/js/pages/errors/500.tsx
 * purpose: Custom 500 server error page
 * depends on: @inertiajs/react
 * used by: bootstrap/app.php error handler
 */
export default function ServerError() {
    return (
        <>
            <Head title="Server Error" />
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6 text-center">
                <div className="text-7xl mb-6">⚠️</div>
                <h1 className="text-5xl font-black text-slate-800 mb-2">500</h1>
                <p className="text-lg font-semibold text-slate-600 mb-1">Something went wrong</p>
                <p className="text-sm text-slate-400 mb-8 max-w-sm">
                    We ran into an unexpected error. Please try again or contact support if it persists.
                </p>
                <Link
                    href="/dashboard"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-6 py-3 rounded-sm text-sm transition-colors"
                >
                    Go to Dashboard
                </Link>
            </div>
        </>
    );
}
