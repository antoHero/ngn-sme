import { Head, Link } from '@inertiajs/react';

/**
 * resources/js/pages/errors/404.tsx
 * purpose: Custom 404 not-found page matching SwiftStock app style
 * depends on: @inertiajs/react
 * used by: bootstrap/app.php error handler (Inertia::render)
 */
export default function NotFound() {
    return (
        <>
            <Head title="Page Not Found" />
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6 text-center">
                <div className="text-7xl mb-6">📦</div>
                <h1 className="text-5xl font-black text-slate-800 mb-2">404</h1>
                <p className="text-lg font-semibold text-slate-600 mb-1">Page not found</p>
                <p className="text-sm text-slate-400 mb-8 max-w-sm">
                    The page you're looking for has been moved, deleted, or never existed.
                </p>
                <Link
                    href="/dashboard"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-6 py-3 rounded-sm text-sm transition-colors"
                >
                    Go to Dashboard
                </Link>
                <Link
                    href="javascript:history.back()"
                    className="mt-3 text-sm text-slate-400 hover:text-slate-600 font-semibold"
                >
                    ← Go back
                </Link>
            </div>
        </>
    );
}
