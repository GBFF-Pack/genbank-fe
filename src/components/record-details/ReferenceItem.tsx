import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { Reference } from '../../types';

interface Props {
    reference: Reference;
}

// A single REFERENCE entry, collapsed by default. All of its data already
// came in with the parsed header (nothing here triggers a new request), so
// expanding it just reveals fields that were sitting in memory the whole
// time -- no extra parsing or backend work involved.
export default function ReferenceItem({ reference }: Props) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="border border-gray-200 rounded-md overflow-hidden">
            <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left bg-gray-50 hover:bg-gray-100 transition-colors"
            >
                <span className="flex items-center gap-2 min-w-0">
                    {expanded ? (
                        <ChevronDown size={16} className="shrink-0 text-gray-500" />
                    ) : (
                        <ChevronRight size={16} className="shrink-0 text-gray-500" />
                    )}
                    <span className="text-xs font-semibold text-gray-500 shrink-0">#{reference.number}</span>
                    <span className="text-sm text-gray-800 truncate">{reference.title || 'Untitled reference'}</span>
                </span>
                {reference.pubmed && (
                    <span className="text-xs text-blue-600 shrink-0">PMID: {reference.pubmed}</span>
                )}
            </button>

            {expanded && (
                <div className="px-4 py-3 text-sm space-y-2 bg-white border-t border-gray-200">
                    {reference.authors && (
                        <p><span className="font-semibold text-gray-600">Authors: </span>{reference.authors}</p>
                    )}
                    {reference.title && (
                        <p><span className="font-semibold text-gray-600">Title: </span>{reference.title}</p>
                    )}
                    {reference.journal && (
                        <p><span className="font-semibold text-gray-600">Journal: </span>{reference.journal}</p>
                    )}
                    {reference.range && (
                        <p><span className="font-semibold text-gray-600">Range: </span>{reference.range}</p>
                    )}
                    {reference.pubmed && (
                        <p>
                            <span className="font-semibold text-gray-600">PubMed: </span>
                            <a
                                href={`https://pubmed.ncbi.nlm.nih.gov/${reference.pubmed}/`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline"
                            >
                                {reference.pubmed}
                            </a>
                        </p>
                    )}
                    {reference.remark && (
                        <p><span className="font-semibold text-gray-600">Remark: </span>{reference.remark}</p>
                    )}
                </div>
            )}
        </div>
    );
}
