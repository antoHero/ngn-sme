import { useSyncStatus } from '@/shared/hooks/useSyncStatus';
import { cn } from '@/lib/utils';

const label: Record<string, string> = {
    idle:    '✓ Synced',
    syncing: '⟳ Syncing…',
    error:   '⚠ Sync error',
    offline: '📵 Offline',
};

const colour: Record<string, string> = {
    idle:    'bg-emerald-50 text-emerald-700',
    syncing: 'bg-blue-50 text-blue-600',
    error:   'bg-red-50 text-red-600',
    offline: 'bg-amber-50 text-amber-700',
};

export default function SyncBadge() {
    const status = useSyncStatus();

    return (
        <span className={cn('text-xs font-bold px-2 py-1 rounded-sm', colour[status])}>
            {label[status]}
        </span>
    );
}
