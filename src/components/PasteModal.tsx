import { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardPaste, X } from 'lucide-react';

interface Props {
    onParse: (text: string) => void;
    onClose: () => void;
}

// Same rule as the backend: a GenBank record starts with a line beginning "LOCUS".
const RECORD_START = /^LOCUS/gm;

// Checks the pasted text before it is sent, so obviously unusable input is
// caught here. The backend repeats these checks and does the real parsing.
function checkPastedText(text: string): string | null {
    if (!text.trim()) return null; // nothing typed yet: no message
    const records = text.match(RECORD_START)?.length ?? 0;
    if (records === 0) return 'This does not look like a GenBank record: no line starts with LOCUS.';
    if (records > 1) return `This text contains ${records} records. Paste one record at a time.`;
    return null;
}

export default function PasteModal({ onParse, onClose }: Props) {
    const [text, setText] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const problem = useMemo(() => checkPastedText(text), [text]);
    const canParse = text.trim().length > 0 && problem === null;

    useEffect(() => {
        textareaRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/40 p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="paste-title"
                className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl bg-white shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <h2 id="paste-title" className="text-xl font-semibold">Paste a GenBank record</h2>
                    <button onClick={onClose} className="rounded p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-3 px-6 py-4">
                    <p className="text-sm text-gray-600">
                        Paste one whole record, from the <code className="font-mono">LOCUS</code> line to the closing{' '}
                        <code className="font-mono">//</code>.
                    </p>
                    <textarea
                        ref={textareaRef}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        spellCheck={false}
                        placeholder={'LOCUS       NC_005816               9609 bp    DNA     circular CON 21-JUL-2008\nDEFINITION  ...\n...\n//'}
                        className="min-h-[18rem] flex-1 resize-y rounded border border-gray-300 p-3 font-mono text-xs leading-relaxed focus:border-blue-500 focus:outline-none"
                    />
                    <div className="flex items-center justify-between text-sm">
                        <span className={problem ? 'text-red-600' : 'text-gray-500'}>
                            {problem ?? `${text.length.toLocaleString()} characters`}
                        </span>
                    </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
                    <button
                        onClick={onClose}
                        className="rounded border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onParse(text)}
                        disabled={!canParse}
                        className="flex items-center gap-2 rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                    >
                        <ClipboardPaste size={18} />
                        Parse record
                    </button>
                </div>
            </div>
        </div>
    );
}
