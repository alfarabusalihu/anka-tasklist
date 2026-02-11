import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Task, CreateTaskDto, UpdateTaskDto } from '../api/tasks';
import { getTasks, createTask, updateTask, deleteTask, getAnalytics } from '../api/tasks';
import { startTimer, stopTimer } from '../api/timeEntries';

interface TaskState {
    tasks: Task[];
    guestTasks: Task[];
    analytics: any;
    isLoading: boolean;
    error: string | null;

    // Filter & Search State
    searchQuery: string;
    sortBy: 'newest' | 'oldest';
    dateFilter: string;
    categoryFilter: string;
    priorityFilter: string;

    // Actions
    setSearchQuery: (query: string) => void;
    setSortBy: (sort: 'newest' | 'oldest') => void;
    setDateFilter: (filter: string) => void;
    setCategoryFilter: (filter: string) => void;
    setPriorityFilter: (filter: string) => void;

    fetchTasks: (isAuthenticated: boolean) => Promise<void>;
    addTask: (data: CreateTaskDto, isAuthenticated: boolean) => Promise<void>;
    patchTask: (id: string, data: UpdateTaskDto, isAuthenticated: boolean) => Promise<void>;
    removeTask: (id: string, isAuthenticated: boolean) => Promise<void>;

    // Analytics
    refreshAnalytics: (isAuthenticated: boolean) => Promise<void>;

    // Timer Actions (Bridged)
    startTaskTimer: (taskId: string, isAuthenticated: boolean) => Promise<void>;
    stopTaskTimer: (taskId: string, entryId: string, isAuthenticated: boolean) => Promise<void>;

    // Migration
    syncGuestTasks: () => Promise<void>;
}

export const useTaskStore = create<TaskState>()(
    persist(
        (set, get) => ({
            tasks: [],
            guestTasks: [],
            analytics: null,
            isLoading: false,
            error: null,

            // Filter & Search State Defaults
            searchQuery: '',
            sortBy: 'newest',
            dateFilter: 'all',
            categoryFilter: 'all',
            priorityFilter: 'all',

            setSearchQuery: (searchQuery) => set({ searchQuery }),
            setSortBy: (sortBy) => set({ sortBy }),
            setDateFilter: (dateFilter) => set({ dateFilter }),
            setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
            setPriorityFilter: (priorityFilter) => set({ priorityFilter }),

            fetchTasks: async (isAuthenticated) => {
                if (!isAuthenticated) {
                    set({ tasks: get().guestTasks, isLoading: false });
                    return;
                }
                set({ isLoading: true });
                try {
                    const { data } = await getTasks();
                    set({ tasks: data, isLoading: false });
                } catch (error) {
                    set({ error: 'Failed to fetch tasks', isLoading: false });
                }
            },

            addTask: async (data, isAuthenticated) => {
                if (!isAuthenticated) {
                    const newTask: Task = {
                        id: `guest-${Date.now()}`,
                        title: data.title,
                        description: data.description || '',
                        priority: data.priority || 'MEDIUM',
                        status: 'PENDING',
                        timeSpent: 0,
                        createdAt: new Date().toISOString(),
                    };
                    set((state) => ({ guestTasks: [newTask, ...state.guestTasks], tasks: [newTask, ...state.tasks] }));
                    return;
                }
                try {
                    const { data: newTask } = await createTask(data);
                    set((state) => ({ tasks: [newTask, ...state.tasks] }));
                } catch (error) {
                    set({ error: 'Failed to create task' });
                }
            },

            patchTask: async (id, data, isAuthenticated) => {
                if (!isAuthenticated) {
                    set((state) => {
                        const updatedGuestTasks = state.guestTasks.map((t) =>
                            t.id === id ? { ...t, ...data } : t
                        );
                        return { guestTasks: updatedGuestTasks, tasks: updatedGuestTasks };
                    });
                    return;
                }
                try {
                    const { data: updatedTask } = await updateTask(id, data);
                    set((state) => ({
                        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
                    }));
                } catch (error) {
                    set({ error: 'Failed to update task' });
                }
            },

            removeTask: async (id, isAuthenticated) => {
                if (!isAuthenticated) {
                    set((state) => {
                        const filtered = state.guestTasks.filter((t) => t.id !== id);
                        return { guestTasks: filtered, tasks: filtered };
                    });
                    return;
                }
                try {
                    await deleteTask(id);
                    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
                } catch (error) {
                    set({ error: 'Failed to delete task' });
                }
            },

            refreshAnalytics: async (isAuthenticated) => {
                if (!isAuthenticated) return;
                try {
                    const { data } = await getAnalytics();
                    set({ analytics: data });
                } catch (error) {
                    console.error('Failed to fetch analytics', error);
                }
            },

            startTaskTimer: async (taskId, isAuthenticated) => {
                if (!isAuthenticated) {
                    return;
                }
                await startTimer(taskId);
            },

            stopTaskTimer: async (taskId, entryId, isAuthenticated) => {
                if (!isAuthenticated) return;
                await stopTimer(taskId, entryId);
                await get().refreshAnalytics(true);
                await get().fetchTasks(true);
            },

            syncGuestTasks: async () => {
                const { guestTasks } = get();
                if (guestTasks.length === 0) return;

                console.log(`[SYNC] Migrating ${guestTasks.length} guest tasks...`);
                for (const task of guestTasks) {
                    try {
                        await createTask({
                            title: task.title,
                            description: task.description,
                            priority: task.priority,
                        });
                    } catch (error) {
                        console.error(`[SYNC] Failed to migrate task: ${task.title}`, error);
                    }
                }
                set({ guestTasks: [] });
                await get().fetchTasks(true);
                await get().refreshAnalytics(true);
            },
        }),
        {
            name: 'anka-task-store',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                guestTasks: state.guestTasks,
                sortBy: state.sortBy,
                dateFilter: state.dateFilter,
                categoryFilter: state.categoryFilter,
                priorityFilter: state.priorityFilter
            }),
        }
    )
);
