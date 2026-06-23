import { useCallback, useRef, useState } from 'react';

export type ToastType = 'ok' | 'error' | 'warn';
export interface Toast {
    msg: string;
    type: ToastType;
}

export function useToast() {
    const [toast, setToast] = useState<Toast | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((msg: string, type: ToastType = 'ok') => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        setToast({ msg, type });
        timerRef.current = setTimeout(() => setToast(null), 2800);
    }, []);

    return { toast, showToast };
}
