import type { Feature } from '../types';

export type StrandKind = 'original' | 'complementary' | 'mixed';

export function getStrandKind(feature: Feature): StrandKind {
    const backendStrandType = feature.strand_type ? feature.strand_type.toLowerCase() : null;
    if (backendStrandType === 'mixed' || backendStrandType === 'complementary' || backendStrandType === 'original') {
        return backendStrandType as StrandKind;
    }

    const locationStrandTypes = new Set<string>();
    (feature.location || []).forEach(loc => {
        if (loc.strand_type) locationStrandTypes.add(String(loc.strand_type).toLowerCase());
    });

    if (locationStrandTypes.has('mixed') || locationStrandTypes.size > 1) return 'mixed';
    if (locationStrandTypes.has('complementary')) return 'complementary';
    return 'original';
}

// Symbol shown in the UI for each strand kind (used instead of text labels).
export const STRAND_SYMBOL: Record<StrandKind, string> = {
    original: '+',
    complementary: '-',
    mixed: '.',
};

// Badge/background color per strand kind, shared between the table and the filters.
export const STRAND_COLOR_CLASS: Record<StrandKind, string> = {
    original: 'bg-green-500',
    complementary: 'bg-red-500',
    mixed: 'bg-yellow-500',
};
