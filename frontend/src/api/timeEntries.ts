import api from './axios';

export interface TimeEntry {
    id: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    taskId: string;
}

export const startTimer = (taskId: string) => api.post<TimeEntry>(`/tasks/${taskId}/time-entries/start`);

export const stopTimer = (taskId: string, entryId: string) => api.patch<TimeEntry>(`/tasks/${taskId}/time-entries/${entryId}/stop`);

export const getTimeEntries = (taskId: string) => api.get<TimeEntry[]>(`/tasks/${taskId}/time-entries`);

export const getActiveTimer = (taskId: string) => api.get<TimeEntry | null>(`/tasks/${taskId}/time-entries/active`);
