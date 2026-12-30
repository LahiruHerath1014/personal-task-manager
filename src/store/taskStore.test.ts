import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useTaskStore } from './taskStore'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/Task'


vi.mock('../services/taskService', () => ({
    getTasks: vi.fn(),
}))

const sampleTask: Task = {
    id: 'task-1',
    title: 'Study React',
    description: 'React concepts and best practices',
    status: 'pending',
    priority: 'high',
    dueDate: '2026-12-31',
    createdAt: '2026-12-20T00:00:00Z',
    updatedAt: '2026-12-20T00:00:00Z',
}

beforeEach(() => {
  localStorage.clear()

  useTaskStore.setState({
    tasks: [],
    isLoading: false,
    error: null,
    hasLoadedInitialData: false,
  })

  vi.clearAllMocks()
})

describe('Task Store', () => {
  it('should add a new task', () => {
    const { addTask } = useTaskStore.getState()

    addTask({
      title: 'Complete ACSD coursework',
      description: 'Finish the React project',
      status: 'pending',
      priority: 'high',
      dueDate: '2026-12-30',
    })

    const tasks = useTaskStore.getState().tasks

    expect(tasks).toHaveLength(1)
    expect(tasks[0].title).toBe('Complete ACSD coursework')
    expect(tasks[0].id).toBeTruthy()
    })

    it('should update an existing task', () => {
    useTaskStore.setState({ tasks: [sampleTask] })

    useTaskStore.getState().updateTask('task-1', {
      title: 'Updated React task',
      status: 'completed',
    })

    const updatedTask = useTaskStore.getState().tasks[0]

    expect(updatedTask.title).toBe('Updated React task')
    expect(updatedTask.status).toBe('completed')
    })

    it('should delete a task', () => {
    useTaskStore.setState({ tasks: [sampleTask] })

    useTaskStore.getState().deleteTask('task-1')

    expect(useTaskStore.getState().tasks).toHaveLength(0)
    })

    it('should fetch initial tasks', async () => {
        vi.mocked(getTasks).mockResolvedValue([sampleTask])

        await useTaskStore.getState().fetchTasks()

        const state = useTaskStore.getState()

        expect(state.tasks).toHaveLength(1)
        expect(state.tasks[0].title).toBe('Study React')
        expect(state.hasLoadedInitialData).toBe(true)
        expect(state.isLoading).toBe(false)
    })

    it('should not fetch tasks again after initial loading', async () => {
        useTaskStore.setState({
        tasks: [sampleTask],
        hasLoadedInitialData: true,
        })

        await useTaskStore.getState().fetchTasks()

        expect(getTasks).not.toHaveBeenCalled()
        expect(useTaskStore.getState().tasks).toHaveLength(1)
    })
})    