import { useMemo, useState, useEffect, useDeferredValue } from 'react';
import type { Feature } from '../../types';
import { getStrandKind, STRAND_SYMBOL, STRAND_COLOR_CLASS, type StrandKind } from '../../utils/strand';

interface FeatureFiltersProps {
    features: Feature[];
    onFiltersChange: (filteredFeatures: Feature[]) => void;
}

// Qualifiers left out of the qualifier filter (protein sequence, not a label)
const EXCLUDED_QUALIFIERS = new Set(['translation']);

const LABEL = 'block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2';
const INPUT = 'w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none';
const CHIP_BOX = 'flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 border border-gray-100 rounded bg-gray-50';
const chipClass = (active: boolean) => `px-2 py-1 text-xs rounded transition-colors ${
    active
        ? 'bg-blue-100 text-blue-800 border border-blue-300 font-semibold'
        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
}`;
const segClass = (active: boolean) => `px-3 py-1.5 text-xs font-bold border transition-colors ${
    active ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:text-blue-600'
}`;

export default function FeatureFilters({ features, onFiltersChange }: FeatureFiltersProps) {
    const [open, setOpen] = useState(true);
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
    const [strandFilter, setStrandFilter] = useState<'all' | StrandKind>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedQual, setSelectedQual] = useState<string | null>(null);
    const [qualMode, setQualMode] = useState<'has' | 'lacks'>('has');
    const [qualSearch, setQualSearch] = useState('');
    const [qualValue, setQualValue] = useState('');
    const [exactValue, setExactValue] = useState(false);
    // Typing in the value box should not block the input on large records
    const deferredQualValue = useDeferredValue(qualValue);

    const uniqueKeys = useMemo(() => {
        const keys = new Set<string>();
        features.forEach(f => { if (f.key) keys.add(f.key); });
        return Array.from(keys).sort();
    }, [features]);

    const uniqueQuals = useMemo(() => {
        const quals = new Set<string>();
        features.forEach(f => (f.qualifiers || []).forEach(q => {
            if (q.key && !EXCLUDED_QUALIFIERS.has(q.key)) quals.add(q.key);
        }));
        return Array.from(quals).sort();
    }, [features]);

    useEffect(() => {
        const term = deferredQualValue.trim().toLowerCase();
        const qualFilterActive = selectedQual !== null || term !== '';
        const valueMatches = (value: string | null | undefined) => {
            if (term === '') return true;
            const v = (value ?? '').trim().toLowerCase();
            return exactValue ? v === term : v.includes(term);
        };
        // Does the feature carry the selected qualifier (or any, if none selected) with a matching value?
        const hasMatchingQual = (feat: Feature) => (feat.qualifiers || []).some(q =>
            !EXCLUDED_QUALIFIERS.has(q.key) &&
            (selectedQual === null || q.key === selectedQual) &&
            valueMatches(q.value)
        );

        const filtered = features.filter(feat => {
            const keyMatch = selectedKeys.length === 0 || selectedKeys.includes(feat.key);
            const strandMatch = strandFilter === 'all' || getStrandKind(feat) === strandFilter;
            const qualMatch = !qualFilterActive || hasMatchingQual(feat) === (qualMode === 'has');
            return keyMatch && strandMatch && qualMatch;
        });

        onFiltersChange(filtered);
    }, [features, selectedKeys, strandFilter, selectedQual, qualMode, deferredQualValue, exactValue, onFiltersChange]);

    const toggleKey = (key: string) =>
        setSelectedKeys(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);

    const filteredUniqueKeys = uniqueKeys.filter(k => k.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredUniqueQuals = uniqueQuals.filter(q => q.toLowerCase().includes(qualSearch.toLowerCase()));

    const activeCount =
        (strandFilter !== 'all' ? 1 : 0) +
        (selectedKeys.length > 0 ? 1 : 0) +
        (selectedQual !== null || qualValue.trim() !== '' ? 1 : 0);

    const resetAll = () => {
        setStrandFilter('all');
        setSelectedKeys([]);
        setSelectedQual(null);
        setQualMode('has');
        setQualValue('');
        setExactValue(false);
    };

    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4 shadow-sm">
            <div className="flex items-center justify-between">
                <button
                    onClick={() => setOpen(o => !o)}
                    aria-expanded={open}
                    className="text-sm font-semibold text-gray-700 flex items-center gap-2 hover:text-blue-600"
                >
                    <span className={`inline-block transition-transform ${open ? 'rotate-90' : ''}`}>▶</span>
                    Feature Filters
                    {activeCount > 0 && (
                        <span className="px-1.5 py-0.5 text-xs rounded bg-blue-100 text-blue-800 font-semibold">
                            {activeCount} active
                        </span>
                    )}
                </button>
                {activeCount > 0 && (
                    <button onClick={resetAll} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                        Reset all
                    </button>
                )}
            </div>

            {open && (
                <div className="mt-3 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Strand */}
                        <div>
                            <label className={LABEL}>Strand Type</label>
                            <div className="flex flex-wrap gap-2">
                                {(['all', 'original', 'complementary', 'mixed'] as const).map((option) => {
                                    const isActive = strandFilter === option;
                                    const activeClass = option === 'all'
                                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                        : `${STRAND_COLOR_CLASS[option]} text-white border-transparent shadow-sm`;
                                    return (
                                        <button
                                            key={option}
                                            onClick={() => setStrandFilter(option)}
                                            title={option === 'all' ? 'All' : option.charAt(0).toUpperCase() + option.slice(1)}
                                            className={`px-3 py-1.5 text-xs font-bold rounded-md border transition-all min-w-[2.5rem] inline-flex items-center justify-center gap-1 ${
                                                isActive ? activeClass : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                                            }`}
                                        >
                                            {option === 'all' ? 'All' : STRAND_SYMBOL[option]}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Feature keys (several) */}
                        <div>
                            <label className={LABEL}>Filter by Type (Key)</label>
                            <input type="text" placeholder="Search keys..." className={`${INPUT} mb-2`}
                                   value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            <div className={CHIP_BOX}>
                                {filteredUniqueKeys.map(key => (
                                    <button key={key} onClick={() => toggleKey(key)} className={chipClass(selectedKeys.includes(key))}>
                                        {key}
                                    </button>
                                ))}
                                {filteredUniqueKeys.length === 0 && <span className="text-xs text-gray-400 italic">No keys found</span>}
                            </div>
                            {selectedKeys.length > 0 && (
                                <button onClick={() => setSelectedKeys([])} className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium">
                                    Reset selection ({selectedKeys.length})
                                </button>
                            )}
                        </div>

                        {/* Qualifier (one) */}
                        <div>
                            <label className={LABEL}>Filter by Qualifier</label>
                            <input type="text" placeholder="Search qualifiers..." className={`${INPUT} mb-2`}
                                   value={qualSearch} onChange={(e) => setQualSearch(e.target.value)} />
                            <div className={CHIP_BOX}>
                                {filteredUniqueQuals.map(qual => (
                                    <button key={qual}
                                            onClick={() => setSelectedQual(prev => prev === qual ? null : qual)}
                                            className={chipClass(selectedQual === qual)}>
                                        {qual}
                                    </button>
                                ))}
                                {filteredUniqueQuals.length === 0 && <span className="text-xs text-gray-400 italic">No qualifiers found</span>}
                            </div>
                            {selectedQual !== null && (
                                <button onClick={() => setSelectedQual(null)} className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium">
                                    Clear qualifier ({selectedQual})
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Mode and value */}
                    <div>
                        <label className={LABEL}>
                            {selectedQual ? `Value of /${selectedQual}` : 'Value of any qualifier'}
                        </label>
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <div className="inline-flex rounded-md overflow-hidden shrink-0">
                                <button onClick={() => setQualMode('has')} className={`${segClass(qualMode === 'has')} rounded-l-md`}>Has</button>
                                <button onClick={() => setQualMode('lacks')} className={`${segClass(qualMode === 'lacks')} rounded-r-md -ml-px`}>Lacks</button>
                            </div>
                            <input
                                type="text"
                                placeholder={selectedQual
                                    ? 'Optional; empty matches any value (e.g. flags such as /pseudo)'
                                    : 'e.g. rpsL, 16S ribosomal RNA'}
                                className={`${INPUT} md:flex-1`}
                                value={qualValue}
                                onChange={(e) => setQualValue(e.target.value)}
                            />
                            <label className="inline-flex items-center gap-2 text-sm text-gray-600 whitespace-nowrap cursor-pointer">
                                <input type="checkbox" className="h-4 w-4 accent-blue-600"
                                       checked={exactValue} onChange={(e) => setExactValue(e.target.checked)} />
                                Exact value
                            </label>
                        </div>
                        <p className="mt-2 text-xs text-gray-400">
                            Has keeps features with a matching qualifier, Lacks removes them (e.g. /pseudo).
                            Case-insensitive; matches part of the value unless “Exact value” is checked. /translation is not searched.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}