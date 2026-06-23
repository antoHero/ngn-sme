/**
 * SwiftStock utility helpers — mirrors the original JSX utils exactly.
 */

import { clsx  } from 'clsx';
import type {ClassValue} from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

/** Format a number as Nigerian Naira */
export const fmt = (n: number | string | null | undefined): string =>
    '₦' + Number(n ?? 0).toLocaleString('en-NG');

/** Compact Naira format: 1500000 → ₦1.5M */
export const fmtShort = (n: number | string | null | undefined): string => {
    const v = Number(n ?? 0);

    if (v >= 1_000_000) {
return '₦' + (v / 1_000_000).toFixed(1) + 'M';
}

    if (v >= 1_000)     {
return '₦' + (v / 1_000).toFixed(1) + 'k';
}

    return fmt(v);
};

/** Human-readable relative time */
export const timeAgo = (ts: number | string): string => {
    const d = Date.now() - new Date(ts).getTime();

    if (d < 60_000)      {
return 'Just now';
}

    if (d < 3_600_000)   {
return Math.floor(d / 60_000) + 'm ago';
}

    if (d < 86_400_000)  {
return Math.floor(d / 3_600_000) + 'h ago';
}

    return new Date(ts).toLocaleDateString();
};

export const greetWord = (): string => {
    const h = new Date().getHours();

    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export const emojiFor = (name: string): string => {
    const map: Record<string, string> = {
        indomie: '🍜', noodle: '🍜', pasta: '🍝', milk: '🥛', rice: '🍚',
        garri: '🫘', beans: '🫘', yam: '🥔', tomato: '🍅', oil: '🫙',
        sugar: '🍬', salt: '🧂', flour: '🫙', coke: '🥤', drink: '🥤',
        water: '💧', bread: '🍞', biscuit: '🍪', egg: '🥚', chicken: '🍗',
        fish: '🐟', meat: '🥩', soap: '🧼', detergent: '🧴', dettol: '🧴',
        toothpaste: '🦷', tissue: '🧻', phone: '📱', milo: '🍫',
        pepper: '🌶️', onion: '🧅',
    };
    const lc = (name ?? '').toLowerCase();

    for (const [k, v] of Object.entries(map)) {
        if (lc.includes(k)) {
return v;
}
    }

    return '📦';
};

/** Always returns a valid UUID v4 */
export const uid = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    // RFC 4122 v4 fallback
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;

        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
};

export const today0 = (): number => {
    const d = new Date();

    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/**
 * Convert a relative path to a full URL (used by existing Chisel components).
 * Preserves the existing contract from the original utils.ts.
 */
export function toUrl(path: string | { url: string } | undefined): string {
    if (!path) {
return '#';
}

    const str = typeof path === 'object' ? path.url : path;

    if (str.startsWith('http') || str.startsWith('/')) {
return str;
}

    return '/' + str;
}
