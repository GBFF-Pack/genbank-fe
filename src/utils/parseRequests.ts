import { API_BASE } from './api';

export interface ParseResult {
    ok: boolean;
    status: number;
    // The parsed record on success, or the backend's error body ({ detail, error? }).
    body: unknown;
}

// Readable message from a failed parse response. The backend puts the reason
// in `detail`; for parse errors it names the line, column and feature.
export function errorMessage(body: unknown, fallback: string): string {
    if (body && typeof body === 'object' && 'detail' in body) {
        const detail = (body as { detail: unknown }).detail;
        if (typeof detail === 'string') return detail;
    }
    return fallback;
}

function parseJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

// Uploads a file to /api/parse, reporting upload progress (0-100).
// XMLHttpRequest is used because fetch() cannot report upload progress.
// `onUploaded` fires when the file has been sent and the server starts parsing.
export function uploadForParsing(
    file: File,
    onProgress: (percent: number) => void,
    onUploaded: () => void,
): Promise<ParseResult> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_BASE}/api/parse`);
        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                onProgress(Math.round((event.loaded / event.total) * 100));
            }
        };
        xhr.upload.onload = () => onUploaded();
        xhr.onload = () => {
            resolve({
                ok: xhr.status >= 200 && xhr.status < 300,
                status: xhr.status,
                body: parseJson(xhr.responseText),
            });
        };
        xhr.onerror = () => reject(new Error('Could not reach the server. Is the backend running?'));
        const form = new FormData();
        form.append('file', file);
        xhr.send(form);
    });
}

// Sends a pasted GenBank record to /api/parse-text.
export async function parsePastedText(content: string): Promise<ParseResult> {
    let res: Response;
    try {
        res = await fetch(`${API_BASE}/api/parse-text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content }),
        });
    } catch {
        throw new Error('Could not reach the server. Is the backend running?');
    }
    return { ok: res.ok, status: res.status, body: parseJson(await res.text()) };
}
