import { create } from 'zustand'
import type {
    Task,
    CreatetaskInput,
    UpdateTaskInput,
} from '../types/Task'
import { getTasks } from '../services/taskService'


interface TaskStore {
    tasks: Task[]
    isLoading: boolean
    error: string | null
    fetchTasks: () => Promise<void>
    addTask: (task: CreatetaskInput) => void
    updateTask: (id: string, updatedTask: UpdateTaskInput) => void
    deleteTask: (id: string) => void
}
 
export const useTaskStore = create<TaskStore>((set) => ({
    tasks: [],
    isLoading: false,
    error: null,

    fetchTasks: async () => {
        set({ isLoading: true, error: null })

        try {
            const tasks = await getTasks()
            set({ tasks, isLoading: false })
        } catch (error) {
            set({
                error:
                error instanceof Error ? error.message : 'An unknown error occurred',
                isLoading: false,
            })
        }
    },

    addTask: (taskData) => {
        const now = new Date().toISOString()
        const newTask: Task = {
            ...taskData,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
        }

        set((state) => ({
            tasks: [...state.tasks, newTask],
        }))
    },

    updateTask: (id, updates) => {
        set((state) => ({
            tasks: state.tasks.map((task) =>
                task.id === id ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task,
            ),
        }))
    },

    deleteTask: (id) => {
        set((state) => ({
            tasks: state.tasks.filter((task) => task.id !== id),
        }))
    },
}))

