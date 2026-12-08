import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { ACCEPT_ATTRIBUTE } from '../utils/fileTypes';

interface Props {
    onFile: (file: File) => void;
    disabled?: boolean;
    label?: string;
    className?: string;
}

// A button that opens the file picker for GenBank files.
export default function UploadButton({ onFile, disabled = false, label = 'Upload file', className = '' }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <>
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
                className={`flex items-center justify-center gap-2 rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300 ${className}`}
            >
                <Upload size={18} />
                {label}
            </button>
            <input
                ref={inputRef}
                type="file"
                accept={ACCEPT_ATTRIBUTE}
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    // Reset so choosing the same file again still fires onChange.
                    e.target.value = '';
                    if (file) onFile(file);
                }}
            />
        </>
    );
}
