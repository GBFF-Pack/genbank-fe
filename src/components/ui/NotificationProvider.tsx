import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { NotificationContext, type Notice, type NoticeKind } from './notifications';

// How long warnings and info popups stay before closing themselves.
const AUTO_CLOSE_MS = 8000;

const STYLE: Record<NoticeKind, { box: string; icon: ReactNode; title: string }> = {
    error: {
        box: 'border-red-300 bg-red-50 text-red-800',
        icon: <AlertCircle size={20} className="shrink-0 text-red-600" />,
        title: 'Error',
    },
    warning: {
        box: 'border-amber-300 bg-amber-50 text-amber-900',
        icon: <AlertTriangle size={20} className="shrink-0 text-amber-600" />,
        title: 'Warning',
    },
    info: {
        box: 'border-blue-300 bg-blue-50 text-blue-900',
        icon: <Info size={20} className="shrink-0 text-blue-600" />,
        title: 'Info',
    },
};

// The first line is the readable reason. Parse errors add the offending
// line of the file and a "^" marker under the error: those lines are shown
// unwrapped (scrolling sideways if needed) so the marker stays aligned.
function NoticeText({ message }: { message: string }) {
    const [first, ...rest] = message.split('\n');
    return (
        <>
            <div className="mt-1 break-words text-sm">{first}</div>
            {rest.length > 0 && (
                <pre className="mt-2 overflow-x-auto rounded bg-white/60 p-2 font-mono text-xs leading-relaxed">
                    {rest.join('\n')}
                </pre>
            )}
        </>
    );
}

export default function NotificationProvider({ children }: { children: ReactNode }) {
    const [notices, setNotices] = useState<Notice[]>([]);
    const nextId = useRef(1);

    const dismiss = useCallback((id: number) => {
        setNotices(current => current.filter(n => n.id !== id));
    }, []);

    const notify = useCallback((message: string, kind: NoticeKind = 'error') => {
        const id = nextId.current++;
        setNotices(current => [...current, { id, kind, message }]);
        if (kind !== 'error') {
            window.setTimeout(() => dismiss(id), AUTO_CLOSE_MS);
        }
    }, [dismiss]);

    const api = useMemo(() => ({ notify }), [notify]);

    return (
        <NotificationContext.Provider value={api}>
            {children}
            <div
                className="fixed top-4 right-4 z-[60] flex w-[min(36rem,calc(100vw-2rem))] flex-col gap-3"
                aria-live="assertive"
            >
                {notices.map(notice => {
                    const style = STYLE[notice.kind];
                    return (
                        <div
                            key={notice.id}
                            role={notice.kind === 'error' ? 'alert' : 'status'}
                            className={`flex items-start gap-3 rounded-lg border p-4 shadow-lg ${style.box}`}
                        >
                            {style.icon}
                            <div className="min-w-0 flex-1">
                                <div className="font-semibold">{style.title}</div>
                                <NoticeText message={notice.message} />
                            </div>
                            <button
                                onClick={() => dismiss(notice.id)}
                                className="rounded p-1 hover:bg-black/10"
                                aria-label="Close message"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </NotificationContext.Provider>
    );
}
