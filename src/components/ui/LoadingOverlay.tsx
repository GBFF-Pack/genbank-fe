interface Props {
    // Main line, e.g. "Uploading ecoli.gb" or "Parsing record".
    title: string;
    // Upload progress 0-100, or null while the server is parsing
    // (progress unknown: the bar is replaced by a spinner only).
    progress: number | null;
}

// Full-screen popup shown while a record is uploaded and parsed.
export default function LoadingOverlay({ title, progress }: Props) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm">
            <div
                role="status"
                aria-live="polite"
                className="w-[min(24rem,calc(100vw-2rem))] rounded-xl bg-white p-8 text-center shadow-2xl"
            >
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <div className="mt-5 text-lg font-semibold text-gray-800">{title}</div>
                {progress !== null ? (
                    <>
                        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                            <div
                                className="h-full rounded-full bg-blue-600 transition-[width] duration-150"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <div className="mt-2 text-sm text-gray-500">{progress}% uploaded</div>
                    </>
                ) : (
                    <div className="mt-2 text-sm text-gray-500">This can take a few seconds for large genomes.</div>
                )}
            </div>
        </div>
    );
}
