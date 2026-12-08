import { ClipboardPaste } from 'lucide-react';
import UploadButton from './UploadButton';

interface Props {
    onUpload: (file: File) => void;
    onPaste: () => void;
    isLoading: boolean;
}

// Header shown above a loaded record (the start page has its own buttons).
export default function TopBar({ onUpload, onPaste, isLoading }: Props) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h1 className="text-3xl font-bold">GenBank Parsing Tool</h1>
            <div className="flex items-center gap-3">
                <UploadButton onFile={onUpload} disabled={isLoading} label="Upload file" />
                <button
                    type="button"
                    onClick={onPaste}
                    disabled={isLoading}
                    className="flex items-center gap-2 rounded border border-blue-300 bg-white px-4 py-2 font-medium text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <ClipboardPaste size={18} />
                    Paste record
                </button>
            </div>
        </div>
    );
}
