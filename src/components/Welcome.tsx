import { ClipboardPaste, Dna } from 'lucide-react';
import UploadButton from './UploadButton';
import { ACCEPTED_EXTENSIONS } from '../utils/fileTypes';

interface Props {
    onFile: (file: File) => void;
    onPaste: () => void;
    disabled: boolean;
}

// Start page, shown while no record is loaded.
export default function Welcome({ onFile, onPaste, disabled }: Props) {
    return (
        <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center">
            <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Dna size={30} />
                </div>
                <h1 className="mt-6 text-3xl font-bold text-gray-900">Welcome to GenBank Parsing Tool</h1>
                <p className="mt-3 text-gray-600">Upload or paste GenBank record to start</p>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <UploadButton onFile={onFile} disabled={disabled} label="Upload file" className="px-6 py-3" />
                    <button
                        type="button"
                        onClick={onPaste}
                        disabled={disabled}
                        className="flex items-center justify-center gap-2 rounded border border-blue-300 bg-white px-6 py-3 font-medium text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <ClipboardPaste size={18} />
                        Paste record
                    </button>
                </div>

                <p className="mt-6 text-xs text-gray-400">
                    One record per file · {ACCEPTED_EXTENSIONS.join(' ')}
                </p>
            </div>
        </div>
    );
}
