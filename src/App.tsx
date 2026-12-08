import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from './utils/api';
import TopBar from './components/TopBar';
import Welcome from './components/Welcome';
import PasteModal from './components/PasteModal';
import RecordMetrics from './components/RecordMetrics';
import FeatureTable from './components/feature-table/FeatureTable';
import LoadingOverlay from './components/ui/LoadingOverlay';
import NotificationProvider from './components/ui/NotificationProvider';
import { useNotify } from './components/ui/notifications';
import { errorMessage, parsePastedText, uploadForParsing, type ParseResult } from './utils/parseRequests';
import { type GenbankRecord } from './types';

type ParsedGenbankRecord = GenbankRecord & {
    file_id: string;
};

// Remembers the last parsed record's id for the lifetime of the browser tab,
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

function saveFileId(fileId: string | null): void {
    try {
        if (fileId) sessionStorage.setItem(SESSION_STORAGE_KEY, fileId);
        else sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
        // storage unavailable: the session just won't survive a refresh
    }
}

// What the loading popup shows; null = no popup.
interface Progress {
    title: string;
    percent: number | null;
}

export default function App() {
    return (
        <NotificationProvider>
            <GenbankApp />
        </NotificationProvider>
    );
}

function GenbankApp() {
    const notify = useNotify();
    const [data, setData] = useState<ParsedGenbankRecord | null>(null);
    const [progress, setProgress] = useState<Progress | null>(null);
    const [pasteOpen, setPasteOpen] = useState(false);
    // Only "restoring" when a previous upload id is actually saved for this tab;
    // computed up front so the effect below never has to set state synchronously.
    const [restoring, setRestoring] = useState(() => readSavedFileId() !== null);

    // On mount, try to restore whatever was last parsed in this tab.
    useEffect(() => {
        const savedFileId = readSavedFileId();
        if (!savedFileId) return; // nothing to restore; `restoring` already started false

        let cancelled = false;

        (async () => {
            try {
                const res = await fetch(`${API_BASE}/api/record/${savedFileId}`);
                if (!res.ok) {
                    saveFileId(null);
                    return;
                }
                const result = await res.json();
                if (!cancelled) {
                    setData(result as ParsedGenbankRecord);
                }
            } catch (err: unknown) {
                console.error(err);
                saveFileId(null);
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

    // Shared handling of a parse response (upload or paste).
    const applyResult = useCallback((result: ParseResult) => {
        if (!result.ok) {
            notify(errorMessage(result.body, `The server could not parse the record (HTTP ${result.status}).`));
            return false;
        }
        const record = result.body as ParsedGenbankRecord;
        setData(record);
        saveFileId(record.file_id);
        return true;
    }, [notify]);

    const handleUpload = useCallback(async (file: File) => {
        setProgress({ title: `Uploading ${file.name}`, percent: 0 });
        try {
            const result = await uploadForParsing(
                file,
                (percent) => setProgress({ title: `Uploading ${file.name}`, percent }),
                () => setProgress({ title: 'Parsing record...', percent: null }),
            );
            applyResult(result);
        } catch (err: unknown) {
            console.error(err);
            notify(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setProgress(null);
        }
    }, [applyResult, notify]);

    const handlePaste = useCallback(async (text: string) => {
        setProgress({ title: 'Parsing record...', percent: null });
        try {
            // Keep the paste window open on errors, so the text can be fixed.
            if (applyResult(await parsePastedText(text))) {
                setPasteOpen(false);
            }
        } catch (err: unknown) {
            console.error(err);
            notify(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setProgress(null);
        }
    }, [applyResult, notify]);

    const openPaste = useCallback(() => setPasteOpen(true), []);
    const closePaste = useCallback(() => setPasteOpen(false), []);
    const busy = progress !== null;

    if (restoring) {
        return <LoadingOverlay title="Restoring your last session..." progress={null} />;
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-6 text-gray-800 md:px-6 lg:px-8">
            {data ? (
                <div className="w-full space-y-6">
                    <TopBar onUpload={handleUpload} onPaste={openPaste} isLoading={busy} />
                    <RecordMetrics header={data.header} />
                    <FeatureTable
                        key={data.file_id}              // fresh table state for every newly loaded record
                        features={data.features}
                        fileId={data.file_id}
                        locusName={data.header?.locus?.name || 'record'}
                    />
                </div>
            ) : (
                <Welcome onFile={handleUpload} onPaste={openPaste} disabled={busy} />
            )}

            {pasteOpen && <PasteModal onParse={handlePaste} onClose={closePaste} />}
            {progress && <LoadingOverlay title={progress.title} progress={progress.percent} />}
        </div>
    );
}
