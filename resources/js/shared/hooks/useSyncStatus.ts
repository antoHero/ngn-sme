import { useEffect, useState } from 'react';
import { getSyncStatus, onSyncStatus } from '@/lib/sync';

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'offline';

export function useSyncStatus(): SyncStatus {
    const [status, setStatus] = useState<SyncStatus>(getSyncStatus);

    useEffect(() => {
        return onSyncStatus(setStatus);
    }, []);

    return status;
}
