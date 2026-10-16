import { useState } from 'react';
import { X, Database, KeyRound } from 'lucide-react';

interface Props {
    onClose: () => void;
}

// Placeholder for the planned "fetch directly from NCBI" feature. Shows the
// intended UX (accession input, fetch button) so the shape of the feature is
// visible and clickable, without wiring up a real request yet -- there is no
// backend endpoint for this yet, and the input/button are disabled on
// purpose. See NCBI_API_KEY in genbank-be's .env files for the config knob
// this will eventually use.
export default function NcbiImportModal({ onClose }: Props) {
    const [accession, setAccession] = useState('');

    return (
        <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-md p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Database size={20} className="text-blue-600" />
                        Import from NCBI
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700" aria-label="Close">
                        <X size={20} />
                    </button>
                </div>

                <span className="inline-block mb-4 text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-1 rounded">
                    Coming soon
                </span>

                <p className="text-sm text-gray-600 mb-4">
                    Fetch a GenBank record directly by accession number instead of uploading a file
                    -- e.g. <code className="bg-gray-100 px-1 rounded">NC_045512.2</code>.
                </p>

                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    Accession or GI number
                </label>
                <input
                    type="text"
                    value={accession}
                    onChange={(e) => setAccession(e.target.value)}
                    placeholder="e.g. NM_001301717"
                    disabled
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md mb-4 bg-gray-50 text-gray-400 cursor-not-allowed"
                />

                <button
                    disabled
                    className="w-full bg-gray-200 text-gray-500 px-4 py-2 rounded cursor-not-allowed font-medium mb-4"
                >
                    Fetch Record
                </button>

                <div className="flex items-start gap-2 text-xs text-gray-400 border-t border-gray-100 pt-3">
                    <KeyRound size={14} className="shrink-0 mt-0.5" />
                    <span>
                        Will use NCBI&apos;s E-utilities API (efetch, db=nucleotide, rettype=gb). A free
                        NCBI API key raises the rate limit from 3 to 10 requests/second.
                    </span>
                </div>
            </div>
        </div>
    );
}
