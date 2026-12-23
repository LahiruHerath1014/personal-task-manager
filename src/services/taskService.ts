import type { Task } from '../types/Task'

const TASK_API_URL = '/data/tasks.json'

const simulateDelay = (milliseconds: number) => 
    new Promise<void>((resolve) => setTimeout(resolve, milliseconds))

    export const getTasks = async (): Promise<Task[]> => {
        await simulateDelay(500)

        const response = await fetch(TASK_API_URL)

        if (!response.ok) {
            throw new Error('Failed to fetch tasks')
        }

        const tasks: Task[] = await response.json()
        return tasks
    }

