import api from './axios';

export interface TimeEntry {
    id: string;
    taskId: string;
    startTime: string;
    endTime?: string;
    duration?: number;
}

export interface Task {
    id: string;
    title: string;
    description?: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    timeSpent: number;
    createdAt: string;
    userId?: string;
    anonymousId?: string;
    timeEntries?: TimeEntry[];
}

export interface CreateTaskDto {
    title: string;
    description?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    anonymousId?: string;
}

export interface UpdateTaskDto {
    title?: string;
    description?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    timeSpent?: number;
}

export const getTasks = (anonymousId?: string) => {
    const params = anonymousId ? { anonymousId } : {};
    return api.get<Task[]>('/tasks', { params });
};

export const createTask = (data: CreateTaskDto) => api.post<Task>('/tasks', data);

export const updateTask = (id: string, data: UpdateTaskDto) => api.patch<Task>(`/tasks/${id}`, data);

export const deleteTask = (id: string) => api.delete(`/tasks/${id}`);

export const getAnalytics = () => api.get('/tasks/analytics');
