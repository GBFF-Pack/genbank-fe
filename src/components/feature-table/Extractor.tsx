import { useState } from 'react';
import { API_BASE } from '../../utils/api';
import { Download, Eye, EyeOff } from 'lucide-react';
import { useNotify } from '../ui/notifications';

interface Props {
    // Whether the feature has a /translation, i.e. a protein sequence to download.
    hasTranslation?: boolean;
    featureIndex: number;
    fileId: string;
}

interface ExtractResult {
    sequence: string;
    header: string;
    fasta_content: string;
    file_name: string;
}

type SequenceType = 'nucleotide' | 'protein';

export default function Extractor({ hasTranslation = false, featureIndex, fileId }: Props) {
    const notify = useNotify();
    const [extractedSeq, setExtractedSeq] = useState<string | null>(null);
    const [fastaContent, setFastaContent] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    // Whether the extracted sequence panel is currently shown. Kept separate
    // from `extractedSeq` so hiding it doesn't throw away the already-fetched
    // result - toggling back on again doesn't need to hit the API a second time.
    const [sequenceVisible, setSequenceVisible] = useState(false);
    // Tracks which action is in flight so only the clicked button shows a loading state.
    const [loading, setLoading] = useState<'download' | 'show' | 'protein' | null>(null);

    const downloadFasta = (content: string, name: string) => {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    // Requests one feature's FASTA from the backend, which builds the
    // NCBI-style definition line (>lcl|ACCESSION.VERSION_cds_PROTEIN_ID_1
    // [gene=...] [location=...] ...) followed by the sequence on one line.
    const requestFasta = async (sequenceType: SequenceType): Promise<ExtractResult> => {
        const res = await fetch(`${API_BASE}/api/extract`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                file_id: fileId,
                feature_index: featureIndex,
                sequence_type: sequenceType,
            })
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.detail || "Extraction failed");
        }

        return res.json();
    };

    const fetchSequence = async (): Promise<ExtractResult> => {
        const result = await requestFasta('nucleotide');
        setExtractedSeq(result.sequence);
        setFastaContent(result.fasta_content);
        setFileName(result.file_name);
        return result;
    };

    const handleDownloadProtein = async () => {
        setLoading('protein');
        try {
            const result = await requestFasta('protein');
            downloadFasta(result.fasta_content, result.file_name);
        } catch (err: unknown) {
            console.error(err);
            notify(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setLoading(null);
        }
    };

    const handleExtractAndDownload = async () => {
        setLoading('download');
        try {
            // Only downloads: the sequence panel stays as it is (the fetched
            // result is kept, so "Show Sequence" afterwards needs no new request).
            const result = await fetchSequence();
            downloadFasta(result.fasta_content, result.file_name);
        } catch (err: unknown) {
            console.error(err);
            notify(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setLoading(null);
        }
    };

    // Toggles the sequence panel. Fetches only the first time (or if hidden
    // and re-shown, reuses what's already been retrieved) - no automatic
    // FASTA download either way.
    const handleToggleSequence = async () => {
        if (sequenceVisible) {
            setSequenceVisible(false);
            return;
        }

        if (extractedSeq) {
            setSequenceVisible(true);
            return;
        }

        setLoading('show');
        try {
            await fetchSequence();
            setSequenceVisible(true);
        } catch (err: unknown) {
            console.error(err);
            notify(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setLoading(null);
        }
    };

    return (
        <div>
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={handleToggleSequence}
                    disabled={loading !== null}
                    className={`px-4 py-2 rounded flex items-center gap-2 font-medium transition-colors border ${
                        loading !== null
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-blue-600 border-blue-300 hover:bg-blue-50'
                    }`}
                >
                    {sequenceVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                    {loading === 'show' ? "Retrieving..." : sequenceVisible ? "Hide Sequence" : "Show Sequence"}
                </button>

                <button
                    onClick={handleExtractAndDownload}
                    disabled={loading !== null}
                    className={`px-4 py-2 rounded flex items-center gap-2 text-white font-medium transition-colors ${loading !== null ? 'bg-blue-400! cursor-not-allowed' : 'bg-blue-600! hover:bg-blue-700! shadow-md'}`}
                >
                    <Download size={16} />
                    {loading === 'download' ? "Extracting..." : "Extract & Download FASTA"}
                </button>

                {hasTranslation && (
                    <button
                        onClick={handleDownloadProtein}
                        disabled={loading !== null}
                        title="Amino-acid sequence from the /translation qualifier"
                        className={`px-4 py-2 rounded flex items-center gap-2 font-medium transition-colors border ${
                            loading !== null
                                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                : 'bg-white text-green-700 border-green-300 hover:bg-green-50'
                        }`}
                    >
                        <Download size={16} />
                        {loading === 'protein' ? "Preparing..." : "Download Protein FASTA"}
                    </button>
                )}
            </div>

            {extractedSeq && sequenceVisible && (
                <div className="mt-4 bg-white p-4 rounded-lg font-mono text-sm break-all border border-gray-300 shadow-sm">
                    <div className="text-xs text-blue-600 font-bold mb-2 uppercase tracking-wider">Extracted Sequence:</div>
                    <div className="text-gray-800">{extractedSeq}</div>

                    {fastaContent && fileName && (
                        <button
                            onClick={() => downloadFasta(fastaContent, fileName)}
                            className="mt-3 px-4 py-2 rounded flex items-center gap-2 text-blue-600 font-medium border border-blue-200 hover:bg-blue-50 transition-colors"
                        >
                            <Download size={16} />
                            Download FASTA
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
