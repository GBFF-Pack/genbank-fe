import { useState } from 'react';
import { Download } from 'lucide-react';

interface Props {
    featureKey: string;
    featureIndex: number;
    fileId: string;
    locusName: string;
    locStr: string;
    strandSymbol: string;
}

export default function Extractor({ featureKey, featureIndex, fileId, locusName, locStr, strandSymbol }: Props) {
    const [extractedSeq, setExtractedSeq] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleExtract = async () => {
        setLoading(true);
        setError(null);
        const headerName = `${locusName}_${featureKey}_${locStr}_${strandSymbol}`;

        try {
            const res = await fetch("http://localhost:8000/api/extract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    file_id: fileId,
                    feature_index: featureIndex,
                    header_name: headerName
                })
            });

            if (!res.ok) {
                const errData = await res.json();
                setError(errData.detail || "Extraction failed");
                return;
            }

            const result = await res.json();
            setExtractedSeq(result.sequence);

            // Automatic FASTA download
            const blob = new Blob([result.fasta_content], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = result.file_name;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err: unknown) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <button
                onClick={handleExtract}
                disabled={loading}
                className={`px-4 py-2 rounded flex items-center gap-2 text-white font-medium transition-colors ${loading ? 'bg-blue-400! cursor-not-allowed' : 'bg-blue-600! hover:bg-blue-700! shadow-md'}`}
            >
                <Download size={16} />
                {loading ? "Extracting..." : "Extract & Download FASTA"}
            </button>

            {error && <div className="mt-3 text-red-600 text-sm bg-red-50 p-2 rounded border border-red-200">{error}</div>}

            {extractedSeq && (
                <div className="mt-4 bg-white p-4 rounded-lg font-mono text-sm break-all border border-gray-300 shadow-sm">
                    <div className="text-xs text-blue-600 font-bold mb-2 uppercase tracking-wider">Extracted Sequence:</div>
                    <div className="text-gray-800">{extractedSeq}</div>
                </div>
            )}
        </div>
    );
}