import { createContext, useContext } from 'react';

export type NoticeKind = 'error' | 'warning' | 'info';

export interface Notice {
    id: number;
    kind: NoticeKind;
    message: string;
}

export interface NotificationApi {
    // Shows a popup. Errors stay until closed; warnings and info close by
    // themselves after a few seconds (and can be closed earlier).
    notify: (message: string, kind?: NoticeKind) => void;
}

export const NotificationContext = createContext<NotificationApi>({
    notify: () => {},
});

export function useNotify() {
    return useContext(NotificationContext).notify;
}
