import { useEffect, useState } from 'react';

export function useIsMobile(breakpoint = 768): boolean {
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth < breakpoint : false,
    );

    useEffect(() => {
        const fn = (): void => setIsMobile(window.innerWidth < breakpoint);
        window.addEventListener('resize', fn);

        return () => window.removeEventListener('resize', fn);
    }, [breakpoint]);

    return isMobile;
}
