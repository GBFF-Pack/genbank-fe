import { useEffect, useState } from 'react';
import { API_BASE } from './utils/api';
import TopBar from './components/TopBar';
import RecordMetrics from './components/RecordMetrics';
import FeatureTable from './components/feature-table/FeatureTable';
import { type GenbankRecord } from './types';

type ParsedGenbankRecord = GenbankRecord & {
    file_id: string;
};

// Remembers the last uploaded file's id for the lifetime of the browser tab,
// so a page refresh (or an accidental navigation back) can restore the view
// via GET /api/record/{file_id} instead of forcing a re-upload.
const SESSION_STORAGE_KEY = 'genbank_last_file_id';

// Falls back to this whenever no record is loaded (or a record has no
// description in its header).
const DEFAULT_TAB_TITLE = 'GenBank Parser Tool';

function readSavedFileId(): string | null {
    try {
        return sessionStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
        return null; // storage unavailable (private mode, blocked site data, ...)
    }
}

export default function App() {
    const [data, setData] = useState<ParsedGenbankRecord | null>(null);
    const [loading, setLoading] = useState(false);
    // Only "restoring" when a previous upload id is actually saved for this tab;
    // computed up front so the effect below never has to set state synchronously.
    const [restoring, setRestoring] = useState(() => readSavedFileId() !== null);
    const [error, setError] = useState<string | null>(null);

    // On mount, try to restore whatever was last uploaded in this tab.
    useEffect(() => {
        const savedFileId = readSavedFileId();
        if (!savedFileId) return; // nothing to restore; `restoring` already started false

        let cancelled = false;

        (async () => {
            try {
                const res = await fetch(`${API_BASE}/api/record/${savedFileId}`);
                if (!res.ok) {
                    sessionStorage.removeItem(SESSION_STORAGE_KEY);
                    return;
                }
                const result = await res.json();
                if (!cancelled) {
                    setData(result as ParsedGenbankRecord);
                }
            } catch (err: unknown) {
                console.error(err);
                sessionStorage.removeItem(SESSION_STORAGE_KEY);
            } finally {
                if (!cancelled) {
                    setRestoring(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    // Show the parsed record's header description as the tab/page title,
    // falling back to the default title when nothing is loaded (or the
    // header has no description).
    useEffect(() => {
        document.title = data?.header?.description?.trim() || DEFAULT_TAB_TITLE;
    }, [data]);

    const handleUpload = async (file: File) => {
        setLoading(true);
        setError(null);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch(`${API_BASE}/api/parse`, {
                method: "POST",
                body: formData,
            });
            if (!res.ok) {
                setError("Server failed to parse the file.");
                return;
            }
            const result = await res.json();
            setData(result as ParsedGenbankRecord);
            sessionStorage.setItem(SESSION_STORAGE_KEY, result.file_id);
        } catch (err: unknown) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    if (restoring) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-500">
                Restoring your last session...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-6 lg:px-8 text-gray-800">
            <div className="w-full space-y-6">

                <TopBar onUpload={handleUpload} isLoading={loading} />

                {error && <div className="p-4 bg-red-100 text-red-700 rounded border border-red-300">Error: {error}</div>}

                {data && (
                    <>
                        <RecordMetrics header={data.header} />
                        <FeatureTable
                            key={data.file_id}              // fresh table state for every newly loaded file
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