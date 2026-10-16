import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { Header } from '../../types';
import ReferenceItem from './ReferenceItem';

interface Props {
    header: Header;
}

// Collapsed-by-default panel for the header fields that don't fit in the
// RecordMetrics summary: VERSION, DBLINK, DATASOURCE, KEYWORDS, COMMENT and
// REFERENCE. Everything here was already parsed along with the rest of the
// header on upload -- toggling this open/closed is a pure UI state change,
// it does not re-parse or re-fetch anything.
export default function RecordDetails({ header }: Props) {
    const [expanded, setExpanded] = useState(false);

    const references = header.references || [];
    const dblink = header.dblink || [];
    const keywords = header.keywords || [];

    const hasExtraMeta = Boolean(
        header.version || header.datasource || dblink.length || keywords.length || header.comment
    );

    if (!hasExtraMeta && references.length === 0) {
        return null;
    }

    return (
        <div className="mt-6 border-t border-gray-200 pt-4">
            <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="w-full flex items-center justify-between text-left"
            >
                <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    Additional Details
                    {references.length > 0 && (
                        <span className="text-xs font-normal text-gray-400">
                            ({references.length} reference{references.length === 1 ? '' : 's'})
                        </span>
                    )}
                </span>
                <span className="text-xs text-gray-400">{expanded ? 'Hide' : 'Show'}</span>
            </button>

            {expanded && (
                <div className="mt-4 space-y-6">
                    {hasExtraMeta && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            {header.version && (
                                <p><span className="font-semibold text-gray-600">Version: </span>{header.version}</p>
                            )}
                            {header.datasource && (
                                <p><span className="font-semibold text-gray-600">Data source: </span>{header.datasource}</p>
                            )}
                            {dblink.length > 0 && (
                                <p className="sm:col-span-2">
                                    <span className="font-semibold text-gray-600">DBLink: </span>{dblink.join(', ')}
                                </p>
                            )}
                            {keywords.length > 0 && (
                                <p className="sm:col-span-2">
                                    <span className="font-semibold text-gray-600">Keywords: </span>{keywords.join(', ')}
                                </p>
                            )}
                        </div>
                    )}

                    {header.comment && (
                        <div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Comment</div>
                            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded p-3 whitespace-pre-line">
                                {header.comment}
                            </p>
                        </div>
                    )}

                    {references.length > 0 && (
                        <div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                                References
                            </div>
                            <div className="space-y-2">
                                {references.map((ref) => (
                                    <ReferenceItem key={ref.number} reference={ref} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
