import { cn } from '@/lib/utils';
import type { Toast } from '@/shared/hooks/useToast';

interface Props {
    toast: Toast | null;
}

const colours: Record<string, string> = {
    ok:    'bg-slate-800 text-white',
    error: 'bg-red-500 text-white',
    warn:  'bg-amber-500 text-white',
};

export default function ToastBar({ toast }: Props) {
    if (!toast) {
return null;
}

    return (
        <div
            className={cn(
                'fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[999]',
                'px-5 py-3 rounded-sm shadow-lg text-sm font-bold max-w-xs text-center',
                'animate-in fade-in slide-in-from-bottom-2 duration-200',
                colours[toast.type] ?? colours.ok,
            )}
        >
            {toast.msg}
        </div>
    );
}
