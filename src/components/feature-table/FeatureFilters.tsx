import { useMemo, useState, useEffect } from 'react';
import type { Feature } from '../../types';
import { getStrandKind, STRAND_SYMBOL, STRAND_COLOR_CLASS, type StrandKind } from '../../utils/strand';

interface FeatureFiltersProps {
    features: Feature[];
    onFiltersChange: (filteredFeatures: Feature[]) => void;
}

export default function FeatureFilters({ features, onFiltersChange }: FeatureFiltersProps) {
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
    const [strandFilter, setStrandFilter] = useState<'all' | StrandKind>('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Extract unique keys for filtering
    const uniqueKeys = useMemo(() => {
        const keys = new Set<string>();
        features.forEach(f => {
            if (f.key) keys.add(f.key);
        });
        return Array.from(keys).sort();
    }, [features]);

    // Apply filters whenever state changes
    useEffect(() => {
        const filtered = features.filter(feat => {
            // Key Filter
            const keyMatch = selectedKeys.length === 0 || selectedKeys.includes(feat.key);
            
            // Strand Filter
            const strandMatch = strandFilter === 'all' || getStrandKind(feat) === strandFilter;

            return keyMatch && strandMatch;
        });

        onFiltersChange(filtered);
    }, [features, selectedKeys, strandFilter, onFiltersChange]);

    const toggleKey = (key: string) => {
        setSelectedKeys(prev => 
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const filteredUniqueKeys = uniqueKeys.filter(k => 
        k.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                🔍 Feature Filters
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strand Filter */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                        Strand Type
                    </label>
                    <div className="flex gap-2">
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
                                        isActive
                                            ? activeClass
                                            : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                                    }`}
                                >
                                    {option === 'all' ? 'All' : STRAND_SYMBOL[option]}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Key Filter */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                        Filter by Type (Key)
                    </label>
                    <input 
                        type="text"
                        placeholder="Search keys..."
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md mb-2 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 border border-gray-100 rounded bg-gray-50">
                        {filteredUniqueKeys.map(key => (
                            <button
                                key={key}
                                onClick={() => toggleKey(key)}
                                className={`px-2 py-1 text-xs rounded transition-colors ${
                                    selectedKeys.includes(key)
                                        ? 'bg-blue-100 text-blue-800 border border-blue-300 font-semibold'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                                }`}
                            >
                                {key}
                            </button>
                        ))}
                        {filteredUniqueKeys.length === 0 && (
                            <span className="text-xs text-gray-400 italic">No keys found</span>
                        )}
                    </div>
                    {selectedKeys.length > 0 && (
                        <button 
                            onClick={() => setSelectedKeys([])}
                            className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Reset selection ({selectedKeys.length})
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
