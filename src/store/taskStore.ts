
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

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
  hasLoadedInitialData: boolean

  fetchTasks: () => Promise<void>
  addTask: (task: CreatetaskInput) => void
  updateTask: (id: string, updates: UpdateTaskInput) => void
  deleteTask: (id: string) => void
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      isLoading: false,
      error: null,
      hasLoadedInitialData: false,

      fetchTasks: async () => {
        // Don't overwrite existing persisted tasks
        if (get().hasLoadedInitialData) return

        set({ isLoading: true, error: null })

        try {
          const tasks = await getTasks()

          set({
            tasks,
            isLoading: false,
            hasLoadedInitialData: true,
          })
        } catch (error) {
          set({
            error:
              error instanceof Error
                ? error.message
                : 'An unknown error occurred',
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
            task.id === id
              ? {
                  ...task,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : task,
          ),
        }))
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }))
      },
    }),
    {
      name: 'personal-task-manager-storage',

      // Only save task data and initialization status
      partialize: (state) => ({
        tasks: state.tasks,
        hasLoadedInitialData: state.hasLoadedInitialData,
      }),
    },
  ),
)
