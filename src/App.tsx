import { useState } from 'react';
import TopBar from './components/TopBar';
import RecordMetrics from './components/RecordMetrics';
import FeatureTable from './components/feature-table/FeatureTable';
import { type GenbankRecord } from './types';

type ParsedGenbankRecord = GenbankRecord & {
    file_id: string;
};

export default function App() {
    const [data, setData] = useState<ParsedGenbankRecord | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleUpload = async (file: File) => {
        setLoading(true);
        setError(null);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch("http://localhost:8000/api/parse", {
                method: "POST",
                body: formData,
            });
            if (!res.ok) {
                setError("Server failed to parse the file.");
                return;
            }
            const result = await res.json();
            setData(result as ParsedGenbankRecord);
        } catch (err: unknown) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-6 lg:px-8 text-gray-800">
            <div className="w-full space-y-6">

                <TopBar onUpload={handleUpload} isLoading={loading} />

                {error && <div className="p-4 bg-red-100 text-red-700 rounded border border-red-300">Error: {error}</div>}

                {data && (
                    <>
                        <RecordMetrics header={data.header} />
                        <FeatureTable
                            features={data.features}
                            fileId={data.file_id}               // <-- Add this prop
                            locusName={data.header?.locus?.name || "record"}
                        />
                    </>
                )}

            </div>
        </div>
    );
}