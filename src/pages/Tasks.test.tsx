import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Tasks from './Tasks'
import { useTaskStore } from '../store/taskStore'
import type { Task } from '../types/Task'

const sampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Study React',
    description: 'Revise React concepts and hooks',
    status: 'pending',
    priority: 'high',
    dueDate: '2027-01-05',
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Complete assignment',
    description: 'Finish the weekly programming assignment',
    status: 'completed',
    priority: 'medium',
    dueDate: '2027-01-06',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-21T10:00:00.000Z',
  },
]

beforeEach(() => {
  localStorage.clear()

  useTaskStore.setState({
    tasks: [...sampleTasks],
    isLoading: false,
    error: null,
    hasLoadedInitialData: true,
  })
})

describe('Tasks Component', () => {
  it('should display the existing tasks', () => {
    render(<Tasks />)

    expect(screen.getByText('Study React')).toBeInTheDocument()
    expect(screen.getByText('Complete assignment')).toBeInTheDocument()
    expect(screen.getByText('2 task(s) found')).toBeInTheDocument()
  })

  it('should filter tasks using the search field', async () => {
    const user = userEvent.setup()

    render(<Tasks />)

    await user.type(
      screen.getByRole('textbox', { name: /search tasks/i }),
      'React',
    )

    expect(screen.getByText('Study React')).toBeInTheDocument()
    expect(screen.queryByText('Complete assignment')).not.toBeInTheDocument()
    expect(screen.getByText('1 task(s) found')).toBeInTheDocument()
  })

  it('should filter tasks by status and priority', async () => {
    const user = userEvent.setup()

    render(<Tasks />)

    await user.selectOptions(
      screen.getByRole('combobox', { name: /filter by status/i }),
      'pending',
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: /filter by priority/i }),
      'high',
    )

    expect(screen.getByText('Study React')).toBeInTheDocument()
    expect(screen.queryByText('Complete assignment')).not.toBeInTheDocument()
    expect(screen.getByText('1 task(s) found')).toBeInTheDocument()
  })

  it('should display validation errors for an invalid task title', async () => {
    const user = userEvent.setup()

    render(<Tasks />)

    await user.click(screen.getByRole('button', { name: /new task/i }))

    await user.type(
      screen.getByLabelText('Task title'),
      'AB',
    )

    await user.type(
      screen.getByLabelText('Description'),
      'This is a valid task description',
    )

    await user.type(
      screen.getByLabelText('Due date'),
      '2027-01-05',
    )

    await user.click(screen.getByRole('button', { name: /create task/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Title must be at least 3 characters long.',
    )
  })

  it('should create a new task', async () => {
    const user = userEvent.setup()

    render(<Tasks />)

    await user.click(screen.getByRole('button', { name: /new task/i }))

    await user.type(
      screen.getByLabelText('Task title'),
      'Prepare coursework',
    )

    await user.type(
      screen.getByLabelText('Description'),
      'Complete the remaining coursework tasks',
    )

    await user.type(
      screen.getByLabelText('Due date'),
      '2027-01-07',
    )

    await user.click(screen.getByRole('button', { name: /create task/i }))

    expect(screen.getByText('Prepare coursework')).toBeInTheDocument()
    expect(useTaskStore.getState().tasks).toHaveLength(3)
  })

  it('should edit an existing task', async () => {
    const user = userEvent.setup()

    render(<Tasks />)

    await user.click(
      screen.getByRole('button', { name: 'Edit Study React' }),
    )

    const titleInput = screen.getByLabelText('Task title')

    await user.clear(titleInput)
    await user.type(titleInput, 'Study TypeScript')

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(screen.getByText('Study TypeScript')).toBeInTheDocument()
    expect(useTaskStore.getState().tasks[0].title).toBe('Study TypeScript')
  })

  it('should delete a task after confirmation', async () => {
    const user = userEvent.setup()

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<Tasks />)

    await user.click(
      screen.getByRole('button', { name: 'Delete Study React' }),
    )

    expect(confirmSpy).toHaveBeenCalled()

    expect(screen.queryByText('Study React')).not.toBeInTheDocument()
    expect(useTaskStore.getState().tasks).toHaveLength(1)

    confirmSpy.mockRestore()
  })

  it('should not delete a task when deletion is cancelled', async () => {
    const user = userEvent.setup()

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)

    render(<Tasks />)

    await user.click(
      screen.getByRole('button', { name: 'Delete Study React' }),
    )

    expect(screen.getByText('Study React')).toBeInTheDocument()
    expect(useTaskStore.getState().tasks).toHaveLength(2)

    confirmSpy.mockRestore()
  })
})